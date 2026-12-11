import { useState } from 'react';
import { ArrowLeftRight, Coffee, Hourglass, RefreshCw, UserMinus, Users } from 'lucide-react';
import type { Connection, Invitation, RelationshipType } from '../types';
import { getPerson } from '../data/mockData';
import { useApp } from '../store/AppContext';
import { DEPTHS, DEPTH_ORDER, PRESET_TYPES, RELATIONSHIPS, UNFACETED_REVIEW_MONTHS, descriptionsDiffer } from '../lib/relationships';
import { duration, firstName, formatDate, timeAgoShort } from '../lib/utils';
import { Avatar, Button, Card, ConfirmPopover, Modal, PersonLink } from '../components/ui';
import { RelationshipPills } from '../components/RelationshipBadge';
import { RelationshipForm } from '../components/RelationshipForm';
import { ReflectModal } from '../components/ReflectModal';
import { MetList } from '../components/MetList';

/** How many "Due for reflection" entries are shown before "Show all". */
const DUE_PREVIEW_COUNT = 3;

/** How many connections are shown before "Show all". */
const CONNECTIONS_PREVIEW_COUNT = 3;

function IncomingInvitation({ inv, onRedescribe }: { inv: Invitation; onRedescribe: () => void }) {
  const app = useApp();
  const p = getPerson(inv.personId);
  const name = firstName(p.name);

  return (
    <li className="flex gap-3 border-t border-black/10 px-4 py-3 first:border-t-0">
      <Avatar person={p} size="md" />
      <div className="min-w-0 flex-1">
        <PersonLink id={p.id} className="font-semibold">
          {p.name}
        </PersonLink>
        <p className="text-sm text-black/60">{p.headline}</p>
        <p className="text-xs text-black/50">{timeAgoShort(inv.sentAt)} ago</p>

        {app.faceted && inv.type !== 'unspecified' && (
          <div className="mt-2 rounded-md bg-black/[0.03] p-2.5 text-sm">
            <span className="text-black/70">{name} describes your relationship as </span>
            <RelationshipPills type={inv.type} label={inv.label} depth={inv.depth} />
            <p className="mt-1 italic text-black/70">“{inv.context}”</p>
          </div>
        )}
        {inv.note && <p className="mt-2 border-l-2 border-black/20 pl-2 text-sm text-black/70">{inv.note}</p>}

        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => app.ignoreInvitation(inv.id)}>
            Ignore
          </Button>
          {app.redesign && (
            <Button variant="muted" size="sm" onClick={() => app.followInstead(inv.id)}>
              Follow instead
            </Button>
          )}
          {app.faceted ? (
            <>
              <Button variant="secondary" size="sm" onClick={onRedescribe}>
                I’d describe it differently
              </Button>
              <Button size="sm" onClick={() => app.acceptInvitation(inv.id)} disabled={inv.type === 'unspecified'}>
                Agree & accept
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => app.acceptInvitation(inv.id)}>
              Accept
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

function ConnectionRow({ conn, onReflect }: { conn: Connection; onReflect: () => void }) {
  const app = useApp();
  const p = getPerson(conn.personId);

  // Undifferentiated row: standard mode, or the redesign with faceted connections off.
  if (!app.faceted) {
    return (
      <li className="flex items-center gap-3 border-t border-black/10 px-4 py-3 first:border-t-0">
        <Avatar person={p} size="md" />
        <div className="min-w-0 flex-1">
          <PersonLink id={p.id} className="font-semibold">{p.name}</PersonLink>
          <p className="truncate text-sm text-black/60">{p.headline}</p>
          <p className="text-xs text-black/50">Connected on {formatDate(conn.since)}</p>
        </div>
        {app.redesign && (
          <Button variant="secondary" size="sm" onClick={onReflect}>
            <RefreshCw size={14} /> Reflect
          </Button>
        )}
        <ConfirmPopover
          title={`Remove ${p.name} from your connections?`}
          detail={`${firstName(p.name)} won’t be notified.`}
          confirmLabel="Remove"
          onConfirm={() => app.removeConnection(p.id, false)}
          trigger={(toggle, open) => (
            <button
              className="rounded-full p-2 text-black/60 hover:bg-black/5"
              title="Remove connection"
              aria-expanded={open}
              onClick={toggle}
            >
              <UserMinus size={18} />
            </button>
          )}
        />
      </li>
    );
  }

  return (
    <li className="flex gap-3 border-t border-black/10 px-4 py-3 first:border-t-0">
      <Avatar person={p} size="md" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <PersonLink id={p.id} className="font-semibold">{p.name}</PersonLink>
          <RelationshipPills type={conn.type} label={conn.label} depth={conn.depth} />
        </div>
        <p className="truncate text-sm text-black/60">{p.headline}</p>
        {conn.context ? (
          <p className="mt-1 text-sm italic text-black/70">“{conn.context}”</p>
        ) : (
          <p className="mt-1 text-sm text-black/50">You haven’t described how you know {firstName(p.name)}.</p>
        )}
        {descriptionsDiffer(conn) && (
          <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-800">
            <ArrowLeftRight size={13} /> {firstName(p.name)} describes this as{' '}
            <RelationshipPills type={conn.theirType!} label={conn.theirLabel} depth={conn.theirDepth} size="xs" />
          </p>
        )}
        <p className="mt-1 text-xs text-black/50">
          Connected {formatDate(conn.since)} · Reflected {duration(conn.lastReviewed) === 'today' ? 'today' : `${duration(conn.lastReviewed)} ago`}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <Button variant="secondary" size="sm" onClick={onReflect}>
          <RefreshCw size={14} /> Reflect
        </Button>
      </div>
    </li>
  );
}

export function Network() {
  const app = useApp();
  const [typeFilter, setTypeFilter] = useState<RelationshipType | 'all'>('all');
  const [reflecting, setReflecting] = useState<string | null>(null);
  const [redescribing, setRedescribing] = useState<Invitation | null>(null);
  const [showAllDue, setShowAllDue] = useState(false);
  const [showAllConnections, setShowAllConnections] = useState(false);

  const countOf = (t: RelationshipType) => app.connections.filter((c) => c.type === t).length;

  const showingFilter = app.faceted && typeFilter !== 'all';
  const shown = app.connections
    .filter((c) => !app.faceted || typeFilter === 'all' || c.type === typeFilter)
    .sort((a, b) => b.since.localeCompare(a.since)); // most recently added first

  const filterButton = (id: RelationshipType | 'all', label: string, count: number, Icon = Users) => (
    <button
      key={id}
      onClick={() => setTypeFilter(id)}
      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-black/5 ${
        typeFilter === id ? 'font-semibold text-black/90' : 'text-black/70'
      }`}
    >
      <Icon size={18} /> <span className="flex-1">{label}</span> <span>{count}</span>
    </button>
  );

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[300px_1fr]">
      <aside>
        <Card className="overflow-hidden">
          <h2 className="px-4 py-3 font-semibold">Manage my network</h2>
          {app.faceted ? (
            <>
              {filterButton('all', 'All relationships', app.connections.length)}
              {[...PRESET_TYPES, 'other' as const, 'unspecified' as const]
                // "Not described" only appears when there is something in it.
                .filter((t) => t !== 'unspecified' || countOf(t) > 0)
                .map((t) => filterButton(t, RELATIONSHIPS[t].label, countOf(t), RELATIONSHIPS[t].icon))}
            </>
          ) : (
            filterButton('all', 'Connections', app.connections.length)
          )}
          {app.bufferActive && (
            <button
              onClick={() => document.getElementById('met-list')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
              className="flex w-full items-center gap-3 border-t border-black/10 px-4 py-2.5 text-left text-sm text-black/70 hover:bg-black/5"
            >
              <Coffee size={18} /> <span className="flex-1">Met list</span> <span>{app.metList.length}</span>
            </button>
          )}
          <div className="border-t border-black/10 px-4 py-2.5 text-sm text-black/70">
            Following <span className="float-right">{app.following.length}</span>
          </div>
        </Card>
      </aside>

      <main className="min-w-0 space-y-2">
        <Card>
          <div className="flex items-center justify-between px-4 py-3">
            <h2 className="font-semibold">Invitations{app.incoming.length ? ` (${app.incoming.length})` : ''}</h2>
          </div>
          {app.incoming.length === 0 ? (
            <p className="border-t border-black/10 px-4 py-4 text-sm text-black/60">No pending invitations.</p>
          ) : (
            <ul className="border-t border-black/10">
              {app.incoming.map((inv) => (
                <IncomingInvitation key={inv.id} inv={inv} onRedescribe={() => setRedescribing(inv)} />
              ))}
            </ul>
          )}
          {app.outgoing.length > 0 && (
            <div className="border-t border-black/10 px-4 py-3">
              <p className="mb-2 text-sm font-semibold text-black/70">Sent</p>
              <ul className="space-y-2">
                {app.outgoing.map((inv) => {
                  const p = getPerson(inv.personId);
                  return (
                    <li key={inv.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <Avatar person={p} size="xs" />
                      <PersonLink id={p.id} className="font-semibold">{p.name}</PersonLink>
                      {app.faceted && inv.type !== 'unspecified' && <RelationshipPills type={inv.type} label={inv.label} depth={inv.depth} size="xs" />}
                      <span className="text-xs text-black/50">sent {timeAgoShort(inv.sentAt)} ago</span>
                      <span className="ml-auto flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => app.withdrawInvitation(inv.id)}>Withdraw</Button>
                        <Button variant="muted" size="sm" title="Demo only: pretend they accepted" onClick={() => app.simulateAcceptance(inv.id)}>
                          Simulate acceptance
                        </Button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </Card>

        {/* Hidden while the buffer is off; entries are kept and reappear when it's turned back on. */}
        {app.bufferActive && <MetList />}

        {app.redesign && app.dueConnections.length > 0 && (
          <Card className="ring-1 ring-amber-300">
            <div className="flex items-start gap-3 px-4 py-3">
              <Hourglass size={20} className="mt-0.5 text-amber-700" />
              <div>
                <h2 className="font-semibold">Due for reflection ({app.dueConnections.length})</h2>
                {app.faceted ? (
                  <p className="text-sm text-black/60">
                    Relationships change. Nuance periodically asks whether a connection still describes something real —
                    depending on how well you know them: {DEPTH_ORDER.map((d) => `${DEPTHS[d].label.toLowerCase()} after ${DEPTHS[d].reviewMonths} months`).join(', ')}.
                  </p>
                ) : (
                  <p className="text-sm text-black/60">
                    Every {UNFACETED_REVIEW_MONTHS} months, Nuance asks whether you want to keep each connection, switch to
                    Follow, or remove it. Nothing is removed automatically.
                  </p>
                )}
              </div>
            </div>
            <ul className="border-t border-black/10">
              {(showAllDue ? app.dueConnections : app.dueConnections.slice(0, DUE_PREVIEW_COUNT)).map((c) => {
                const p = getPerson(c.personId);
                return (
                  <li key={c.personId} className="flex items-center gap-3 border-t border-black/10 px-4 py-2.5 first:border-t-0">
                    <Avatar person={p} size="xs" />
                    <div className="min-w-0 flex-1 text-sm">
                      <span className="font-semibold">{p.name}</span>{' '}
                      {app.faceted && <RelationshipPills type={c.type} label={c.label} depth={c.depth} size="xs" />}
                      <p className="truncate text-xs text-black/60">
                        {!app.faceted
                          ? `Connected ${duration(c.since)} ago · last reconsidered ${duration(c.lastReviewed)} ago`
                          : c.type === 'unspecified'
                          ? `Connected ${duration(c.since)} ago with no description`
                          : `Last reflected on ${duration(c.lastReviewed)} ago · “${c.context}”`}
                      </p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => setReflecting(c.personId)}>Reflect</Button>
                  </li>
                );
              })}
            </ul>
            {app.dueConnections.length > DUE_PREVIEW_COUNT && (
              <button
                onClick={() => setShowAllDue(!showAllDue)}
                className="w-full border-t border-black/10 py-2.5 text-sm font-semibold text-black/60 hover:bg-black/5"
              >
                {showAllDue ? 'Show less' : `Show all (${app.dueConnections.length})`}
              </button>
            )}
          </Card>
        )}

        <Card>
          {(!app.faceted || showingFilter) && (
            <div className="px-4 py-3">
              {!app.faceted && <h2 className="font-semibold">{app.connections.length} Connections</h2>}
              {showingFilter && (
                <p className="text-xs text-black/60">
                  Showing: {RELATIONSHIPS[typeFilter].label} ·{' '}
                  <button className="font-semibold text-brand hover:underline" onClick={() => setTypeFilter('all')}>show all</button>
                </p>
              )}
            </div>
          )}
          <ul className="border-t border-black/10">
            {(showAllConnections ? shown : shown.slice(0, CONNECTIONS_PREVIEW_COUNT)).map((c) => (
              <ConnectionRow
                key={c.personId}
                conn={c}
                onReflect={() => setReflecting(c.personId)}
              />
            ))}
            {shown.length === 0 && <li className="px-4 py-4 text-sm text-black/60">No connections match.</li>}
          </ul>
          {shown.length > CONNECTIONS_PREVIEW_COUNT && (
            <button
              onClick={() => setShowAllConnections(!showAllConnections)}
              className="w-full border-t border-black/10 py-2.5 text-sm font-semibold text-black/60 hover:bg-black/5"
            >
              {showAllConnections ? 'Show less' : `Show all (${shown.length})`}
            </button>
          )}
        </Card>
      </main>

      {reflecting && (
        <ReflectModal personId={reflecting} onClose={() => setReflecting(null)} />
      )}
      {redescribing && (
        <Modal title={`Describe your relationship with ${firstName(getPerson(redescribing.personId).name)}`} onClose={() => setRedescribing(null)} wide>
          <p className="mb-4 text-sm text-black/70">
            {firstName(getPerson(redescribing.personId).name)} described it as <RelationshipPills type={redescribing.type} label={redescribing.label} depth={redescribing.depth} />. You can
            accept while describing it your own way — both descriptions are kept, and neither overrides the other.
          </p>
          <RelationshipForm
            person={getPerson(redescribing.personId)}
            initial={{ type: redescribing.type, label: redescribing.label, depth: redescribing.depth ?? undefined, context: '' }}
            submitLabel="Accept with my description"
            onCancel={() => setRedescribing(null)}
            onSubmit={(d) => {
              app.acceptInvitation(redescribing.id, d);
              setRedescribing(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
