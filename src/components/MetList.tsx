import { useState } from 'react';
import { Coffee } from 'lucide-react';
import { getPerson } from '../data/mockData';
import { useApp } from '../store/AppContext';
import { MET_REFLECTION_DAYS } from '../lib/relationships';
import { daysUntil, timeAgoShort } from '../lib/utils';
import { Avatar, Button, Card, PersonLink } from './ui';
import { ConnectModal } from './ConnectButton';

/**
 * The reflection buffer. Clicking Connect (with the buffer on) puts someone here
 * instead of sending an invitation. Each encounter has a seven-day reflection
 * period in which it can be confirmed (→ normal invitation step), dismissed, or
 * left pending. If left until the period ends, the entry is removed — nothing is
 * ever sent automatically, and only a new Connect request starts the process again.
 */
export function MetList() {
  const app = useApp();
  const [confirming, setConfirming] = useState<string | null>(null);
  const pending = app.metList; // expired entries are already excluded by the store

  return (
    <Card>
      <div id="met-list" className="flex items-start gap-3 px-4 py-3">
        <Coffee size={20} className="mt-0.5 text-amber-700" />
        <div className="flex-1">
          <h2 className="font-semibold">Met list{pending.length ? ` (${pending.length})` : ''}</h2>
          <p className="text-sm text-black/60">
            People you’ve met but haven’t yet invited. Nothing is sent until you confirm. Each encounter has a{' '}
            {MET_REFLECTION_DAYS}-day reflection period.
          </p>
        </div>
      </div>

      <ul className="border-t border-black/10">
        {pending.length === 0 && (
          <li className="px-4 py-3 text-sm text-black/60">No encounters waiting for reflection.</li>
        )}
        {pending.map((m) => {
          const p = getPerson(m.personId);
          const left = daysUntil(m.expiresAt);
          return (
            <li key={m.personId} className="flex gap-3 border-t border-black/10 px-4 py-3 first:border-t-0">
              <Avatar person={p} size="md" />
              <div className="min-w-0 flex-1">
                <PersonLink id={p.id} className="font-semibold">{p.name}</PersonLink>
                <p className="truncate text-sm text-black/60">{p.headline}</p>
                <p className="text-xs text-black/50">
                  Added {timeAgoShort(m.metAt)} ago · {left} day{left === 1 ? '' : 's'} left to reflect (until{' '}
                  {new Date(m.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })})
                  {m.leftPending && <span className="ml-1 font-semibold text-black/60">· Left pending</span>}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button variant="ghost" size="sm" onClick={() => app.dismissMet(p.id)}>Dismiss</Button>
                  {!m.leftPending && (
                    <Button variant="muted" size="sm" onClick={() => app.leaveMetPending(p.id)}>Leave pending</Button>
                  )}
                  {app.faceted ? (
                    <Button size="sm" onClick={() => setConfirming(p.id)}>Confirm & describe</Button>
                  ) : (
                    <Button size="sm" onClick={() => app.confirmMet(p.id)}>Confirm & invite</Button>
                  )}
                  <button
                    className="ml-auto text-xs text-black/40 hover:text-black/70 hover:underline"
                    title="Demo only: end the reflection period now"
                    onClick={() => app.expireMetNow(p.id)}
                  >
                    Expire now (demo)
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {confirming && (
        <ConnectModal
          personId={confirming}
          onSend={(d) => app.confirmMet(confirming, d)}
          onClose={() => setConfirming(null)}
        />
      )}
    </Card>
  );
}
