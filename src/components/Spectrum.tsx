import type { DepthKey } from '../types';
import { DEPTHS, DEPTH_KEYS } from '../lib/relationships';

/**
 * Replaces the single "500+ connections" number with a breakdown by depth.
 */
export function Spectrum({
  counts,
  compact = false,
}: {
  counts: Partial<Record<DepthKey, number>>;
  compact?: boolean;
}) {
  // Every depth is listed (zeros included); "Undescribed" only when something is in it.
  const keys = DEPTH_KEYS.filter((d) => d !== 'unknown' || (counts.unknown ?? 0) > 0);
  const total = keys.reduce((sum, d) => sum + (counts[d] ?? 0), 0);

  return (
    <div>
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-black/5">
        {keys.filter((d) => (counts[d] ?? 0) > 0).map((d) => (
          <div
            key={d}
            className={DEPTHS[d].bar}
            style={{ width: `${((counts[d] ?? 0) / total) * 100}%` }}
            title={`${DEPTHS[d].label}: ${counts[d]}`}
          />
        ))}
      </div>
      <ul className={`mt-2 ${compact ? 'space-y-0.5' : 'space-y-1'} text-xs text-black/70`}>
        {keys.map((d) => (
          <li key={d} className="flex items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${DEPTHS[d].bar}`} />
            <span className="flex-1">{DEPTHS[d].label}</span>
            <span className="font-semibold text-black/80">{counts[d] ?? 0}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
