import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, House, Layers, MessageSquare, RotateCcw, Search, Users, type LucideIcon } from 'lucide-react';
import { ME_ID, PEOPLE, getPerson } from '../data/mockData';
import { useApp } from '../store/AppContext';
import { navigate } from '../lib/utils';
import type { Route } from '../App';
import type { Mode } from '../types';
import { MET_REFLECTION_DAYS } from '../lib/relationships';
import { useNotifications } from '../pages/Notifications';
import { Avatar, Button, ConfirmPopover } from './ui';
import { RelationshipBadge } from './RelationshipBadge';

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <a href="#/" aria-label="Nuance home" className="flex shrink-0 items-center justify-center rounded bg-brand text-white" style={{ width: size, height: size }}>
      <Layers size={size * 0.62} strokeWidth={2.4} />
    </a>
  );
}

function NavItem({
  icon: Icon,
  label,
  href,
  active,
  badge,
}: {
  icon: LucideIcon;
  label: string;
  href: string;
  active: boolean;
  badge?: number;
}) {
  return (
    <a
      href={href}
      className={`relative flex h-[52px] min-w-[64px] flex-col items-center justify-center border-b-2 px-2 text-xs ${
        active ? 'border-black/90 text-black/90' : 'border-transparent text-black/60 hover:text-black/90'
      }`}
    >
      <span className="relative">
        <Icon size={24} strokeWidth={active ? 2.2 : 1.8} />
        {!!badge && (
          <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">
            {badge}
          </span>
        )}
      </span>
      <span className="hidden md:block">{label}</span>
    </a>
  );
}

function SearchBox() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const query = q.trim().toLowerCase();
  const results = query
    ? PEOPLE.filter((p) => p.id !== ME_ID && (p.name + ' ' + p.headline).toLowerCase().includes(query)).slice(0, 6)
    : [];

  return (
    <div className="relative">
      <div className="flex h-[34px] w-[280px] items-center gap-2 rounded bg-[#edf3f8] px-3 focus-within:ring-2 focus-within:ring-black/70 max-lg:w-[180px]">
        <Search size={16} className="text-black/60" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search"
          className="w-full bg-transparent text-sm outline-none placeholder:text-black/60"
        />
      </div>
      {open && query && (
        <div className="absolute left-0 top-10 w-[360px] overflow-hidden rounded-lg bg-white shadow-lg ring-1 ring-black/10">
          {results.length === 0 && <p className="p-3 text-sm text-black/60">No people match “{q}”.</p>}
          {results.map((p) => (
            <button
              key={p.id}
              onMouseDown={() => {
                navigate(`/profile/${p.id}`);
                setQ('');
              }}
              className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-black/5"
            >
              <Avatar person={p} size="xs" />
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  {p.name} <RelationshipBadge personId={p.id} size="xs" />
                </span>
                <span className="block truncate text-xs text-black/60">{p.headline}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function MeMenu() {
  const me = getPerson(ME_ID);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="flex h-[52px] min-w-[64px] flex-col items-center justify-center text-xs text-black/60 hover:text-black/90">
        <Avatar person={me} size="xs" className="!h-6 !w-6 !text-[10px]" />
        <span className="hidden items-center md:flex">
          Me <ChevronDown size={14} />
        </span>
      </button>
      {open && (
        <div className="absolute right-0 top-12 w-72 rounded-lg bg-white p-3 shadow-lg ring-1 ring-black/10">
          <div className="flex gap-2">
            <Avatar person={me} size="md" />
            <div>
              <p className="font-semibold">{me.name}</p>
              <p className="text-sm text-black/70">{me.headline}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={() => { navigate(`/profile/${ME_ID}`); setOpen(false); }}>
            View profile
          </Button>
        </div>
      )}
    </div>
  );
}

/** Restores the seeded demo state, after an in-app confirmation. Compact (icon only) below xl. */
function ResetDemoButton() {
  const { resetDemo } = useApp();
  return (
    <ConfirmPopover
      className="ml-2 shrink-0"
      title="Reset all demo data?"
      detail="This can’t be undone."
      confirmLabel="Reset"
      onConfirm={resetDemo}
      trigger={(toggle, open) => (
        <button
          onClick={toggle}
          aria-label="Reset demo"
          aria-expanded={open}
          title="Reset demo data"
          className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-black/60 ring-1 ring-black/20 hover:bg-black/5 hover:text-black/80"
        >
          <RotateCcw size={14} />
          <span className="hidden xl:inline">Reset demo</span>
        </button>
      )}
    />
  );
}

/** The green/grey pill used for on/off state. */
function SwitchPill({ on }: { on: boolean }) {
  return (
    <span className={`relative block h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-emerald-600' : 'bg-black/30'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </span>
  );
}

const MODES: { id: Mode; label: string }[] = [
  { id: 'redesign', label: 'Nuance' },
  { id: 'standard', label: 'Standard LinkedIn' },
];

/**
 * Demo controls: switch between the conventional platform and Nuance's redesign, and turn each
 * Nuance feature on or off independently. The feature switches only apply in the redesign.
 */
function CompareMenu() {
  const app = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const features = [
    {
      label: 'Buffer period',
      description: `Connect adds people to your Met list for ${MET_REFLECTION_DAYS} days before any invitation is sent.`,
      on: app.reflectionBuffer,
      set: app.setReflectionBuffer,
    },
    {
      label: 'Faceted connections',
      description: 'Describe each connection’s context and depth. When off, connections look undifferentiated; descriptions are kept, just hidden.',
      on: app.facetedConnections,
      set: app.setFacetedConnections,
    },
    {
      label: 'Renewal system',
      description: 'Periodically ask whether connections still describe a real relationship. Reminders never remove or downgrade anything on their own.',
      on: app.renewalReminders,
      set: app.setRenewalReminders,
    },
  ];

  return (
    <div ref={ref} className="relative ml-2 shrink-0 border-l border-black/10 pl-3">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Compare designs and turn Nuance features on or off"
        className="flex items-center gap-2 text-xs text-black/70 hover:text-black/90"
      >
        <span className="hidden text-right leading-tight xl:block">
          {app.redesign ? 'Nuance redesign' : 'Standard mode'}
          <span className="block text-[10px] text-black/50">Compare ▾</span>
        </span>
        <SwitchPill on={app.redesign} />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Compare"
          className="fixed inset-x-4 top-14 z-50 rounded-lg bg-white p-4 text-sm shadow-lg ring-1 ring-black/10 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80"
        >
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-black/50">Compare</p>
          <div className="grid grid-cols-2 gap-1 rounded-full bg-black/5 p-1">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => app.setMode(m.id)}
                aria-pressed={app.mode === m.id}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  app.mode === m.id ? 'bg-white text-black/90 shadow' : 'text-black/60 hover:text-black/80'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-black/50">Nuance features</p>
          <ul className={`space-y-3 ${app.redesign ? '' : 'opacity-50'}`}>
            {features.map((f) => (
              <li key={f.label}>
                <button
                  role="switch"
                  aria-checked={f.on}
                  disabled={!app.redesign}
                  onClick={() => f.set(!f.on)}
                  className="flex w-full items-start gap-3 text-left disabled:cursor-not-allowed"
                >
                  <span className="flex-1">
                    <span className="block font-semibold">{f.label}</span>
                    <span className="block text-xs text-black/60">{f.description}</span>
                  </span>
                  <SwitchPill on={f.on} />
                </button>
              </li>
            ))}
          </ul>
          {!app.redesign && <p className="mt-3 text-xs text-black/50">These only apply in the Nuance redesign.</p>}
        </div>
      )}
    </div>
  );
}

export function Navbar({ route }: { route: Route }) {
  const app = useApp();
  const notifications = useNotifications();
  const networkBadge = app.incoming.length + (app.redesign ? app.dueConnections.length : 0);

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-white">
      <div className="mx-auto flex h-[52px] max-w-[1128px] items-center gap-2 px-4">
        <Logo />
        <SearchBox />
        <nav className="ml-auto flex items-center">
          <NavItem icon={House} label="Home" href="#/" active={route.page === 'home'} />
          <NavItem icon={Users} label="My Network" href="#/network" active={route.page === 'network'} badge={networkBadge} />
          <NavItem icon={MessageSquare} label="Messaging" href="#/messaging" active={route.page === 'messaging'} />
          <NavItem icon={Bell} label="Notifications" href="#/notifications" active={route.page === 'notifications'} badge={notifications.length} />
          <MeMenu />
          <CompareMenu />
          <ResetDemoButton />
        </nav>
      </div>
    </header>
  );
}
