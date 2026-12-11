import { CircleExclamationPoint } from 'lucide-react';
import type { Depth, RelationshipType } from '../types';
import { DEPTHS, RELATIONSHIPS, TYPE_BADGE, descriptionsDiffer, relationshipLabel } from '../lib/relationships';
import { useApp } from '../store/AppContext';

const pillClasses = (size: 'xs' | 'sm') =>
  `inline-flex items-center gap-1 whitespace-nowrap rounded-full font-medium ring-1 ring-inset ${
    size === 'xs' ? 'px-1.5 py-0 text-[11px]' : 'px-2 py-0.5 text-xs'
  }`;

/** A pill showing how you know someone (a preset type, or the user's own wording). */
export function TypePill({ type, label, size = 'sm' }: { type: RelationshipType; label?: string; size?: 'xs' | 'sm' }) {
  const Icon = RELATIONSHIPS[type].icon;
  const colours = type === 'unspecified' ? DEPTHS.unknown.badge : TYPE_BADGE;
  return (
    <span className={`${pillClasses(size)} ${colours}`}>
      <Icon size={size === 'xs' ? 11 : 13} />
      {relationshipLabel(type, label)}
    </span>
  );
}

/** A pill showing how well you know someone. */
export function DepthPill({ depth, size = 'sm' }: { depth: Depth; size?: 'xs' | 'sm' }) {
  return (
    <span className={`${pillClasses(size)} ${DEPTHS[depth].badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DEPTHS[depth].bar}`} />
      {DEPTHS[depth].label}
    </span>
  );
}

/** Relationship type and depth side by side. */
export function RelationshipPills({
  type,
  label,
  depth,
  size = 'sm',
}: {
  type: RelationshipType;
  label?: string;
  depth?: Depth | null;
  size?: 'xs' | 'sm';
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <TypePill type={type} label={label} size={size} />
      {depth && type !== 'unspecified' && <DepthPill depth={depth} size={size} />}
    </span>
  );
}

/**
 * How a person relates to the viewer.
 * Standard mode, or faceted connections off: the familiar undifferentiated "· 1st".
 * Redesign: the described relationship, flagged when the two sides describe it differently.
 */
export function RelationshipBadge({ personId, size = 'sm' }: { personId: string; size?: 'xs' | 'sm' }) {
  const { faceted, connectionOf } = useApp();
  const conn = connectionOf(personId);
  if (!conn) return null;

  if (!faceted) return <span className="text-sm font-normal text-black/60">· 1st</span>;

  return (
    <span className="inline-flex items-center gap-1" title={conn.context || undefined}>
      <RelationshipPills type={conn.type} label={conn.label} depth={conn.depth} size={size} />
      {descriptionsDiffer(conn) && (
        <span title="You and they describe this relationship differently">
          <CircleExclamationPoint size={14} className="text-amber-600" />
        </span>
      )}
    </span>
  );
}
