import { Bookmark, Hourglass } from 'lucide-react';
import { ME_ID, PEOPLE, getPerson } from '../data/mockData';
import { useApp } from '../store/AppContext';
import { depthKey } from '../lib/relationships';
import type { DepthKey } from '../types';
import { Avatar, Card, PersonLink } from './ui';
import { Spectrum } from './Spectrum';
import { ConnectButton, FollowButton } from './ConnectButton';

export function useMySpectrum(): Record<DepthKey, number> {
  const { connections } = useApp();
  const counts: Record<DepthKey, number> = { 'met-briefly': 0, conversation: 0, 'worked-together': 0, regular: 0, unknown: 0 };
  connections.forEach((c) => counts[depthKey(c.depth)]++);
  return counts;
}

export function ProfileSidebar() {
  const app = useApp();
  const me = getPerson(ME_ID);
  const spectrum = useMySpectrum();

  return (
    <div className="space-y-2">
      <Card className="overflow-hidden">
        <div className="h-14 bg-gradient-to-r from-sky-200 via-indigo-200 to-emerald-100" />
        <a href={`#/profile/${ME_ID}`} className="block px-4 pb-4">
          <Avatar person={me} size="lg" className="-mt-9 border-2 border-white" />
          <p className="mt-2 text-lg font-semibold hover:underline">{me.name}</p>
          <p className="text-xs text-black/70">{me.headline}</p>
          <p className="mt-1 text-xs text-black/50">{me.location}</p>
        </a>
        <div className="border-t border-black/10 px-4 py-3">
          {app.faceted ? (
            <a href="#/network" className="block">
              <p className="mb-2 text-xs font-semibold text-black/60">Your connections by relationship depth</p>
              <Spectrum counts={spectrum} compact />
            </a>
          ) : (
            <a href="#/network" className="flex justify-between text-xs hover:bg-black/5">
              <span>
                <span className="block font-semibold text-black/60">Connections</span>
                <span className="text-black/90">Grow your network</span>
              </span>
              <span className="font-semibold text-brand">{app.connections.length}</span>
            </a>
          )}
        </div>
        {app.redesign && app.dueConnections.length > 0 && (
          <a href="#/network" className="flex items-center gap-2 border-t border-black/10 px-4 py-3 text-xs font-semibold text-amber-800 hover:bg-amber-50">
            <Hourglass size={14} />
            {app.dueConnections.length} connection{app.dueConnections.length === 1 ? '' : 's'} due for reflection
          </a>
        )}
        <div className="flex items-center gap-2 border-t border-black/10 px-4 py-3 text-xs font-semibold text-black/70">
          <Bookmark size={14} /> Saved items
        </div>
      </Card>
    </div>
  );
}

export function SuggestionsSidebar() {
  const app = useApp();
  const suggestions = PEOPLE.filter(
    (p) => p.id !== ME_ID && !app.connectionOf(p.id) && !app.incomingInvitationFrom(p.id),
  ).slice(0, 4);

  return (
    <div className="space-y-2">
      <Card className="p-4">
        <h2 className="mb-3 font-semibold">People you may know</h2>
        <ul className="space-y-4">
          {suggestions.map((p) => (
            <li key={p.id} className="flex gap-2">
              <Avatar person={p} size="sm" />
              <div className="min-w-0 flex-1">
                <PersonLink id={p.id} className="text-sm font-semibold">
                  {p.name}
                </PersonLink>
                <p className="line-clamp-2 text-xs text-black/60">{p.headline}</p>
                {app.redesign && p.suggestionReason && (
                  <p className="mt-0.5 text-[11px] text-black/50">{p.suggestionReason}</p>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <ConnectButton personId={p.id} size="sm" />
                  {app.redesign && !app.outgoingInvitationTo(p.id) && <FollowButton personId={p.id} size="sm" />}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <footer className="px-4 text-center text-xs text-black/50">
        Accessibility · Privacy & Terms
        <p className="mt-1">Nuance — a speculative redesign for the R175 Countertechnologies project. All profiles are fictional.</p>
      </footer>
    </div>
  );
}
