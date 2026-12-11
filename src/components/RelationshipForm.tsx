import { useState } from 'react';
import type { Depth, Person, RelationshipType } from '../types';
import { DEPTHS, DEPTH_ORDER, PRESET_TYPES, RELATIONSHIPS, TYPE_BADGE } from '../lib/relationships';
import { firstName } from '../lib/utils';
import type { RelationshipDetails } from '../store/AppContext';
import { Button } from './ui';

const MIN_CONTEXT = 8;
const MIN_LABEL = 2;

/**
 * Deliberate friction: a connection can't be created or changed without saying
 * how you know someone (a preset, or your own words), how well you know them
 * (a preset depth), and what the relationship rests on.
 */
export function RelationshipForm({
  person,
  initial,
  showNote = false,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  person: Person;
  initial?: Partial<RelationshipDetails>;
  showNote?: boolean;
  submitLabel: string;
  onSubmit: (d: RelationshipDetails) => void;
  onCancel: () => void;
}) {
  const [type, setType] = useState<RelationshipType | null>(
    initial?.type && initial.type !== 'unspecified' ? initial.type : null,
  );
  const [label, setLabel] = useState(initial?.label ?? '');
  const [depth, setDepth] = useState<Depth | null>(initial?.depth ?? null);
  const [context, setContext] = useState(initial?.context ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const name = firstName(person.name);
  const typeValid = type !== null && (type !== 'other' || label.trim().length >= MIN_LABEL);
  const valid = typeValid && depth !== null && context.trim().length >= MIN_CONTEXT;
  const info = type ? RELATIONSHIPS[type] : null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid)
          onSubmit({
            type: type!,
            label: type === 'other' ? label.trim() : undefined,
            depth: depth!,
            context: context.trim(),
            note: note.trim() || undefined,
          });
      }}
    >
      <p className="mb-3 text-sm font-semibold">How do you know {name}?</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {PRESET_TYPES.map((t) => {
          const r = RELATIONSHIPS[t];
          const Icon = r.icon;
          const selected = t === type;
          return (
            <button
              type="button"
              key={t}
              onClick={() => setType(t)}
              className={`flex gap-2.5 rounded-lg p-2.5 text-left ring-1 transition ${
                selected ? 'bg-brand/5 ring-2 ring-brand' : 'ring-black/15 hover:bg-black/[0.03]'
              }`}
            >
              <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ${TYPE_BADGE}`}>
                <Icon size={15} />
              </span>
              <span>
                <span className="block text-sm font-semibold">{r.label}</span>
                <span className="block text-xs leading-snug text-black/60">{r.description}</span>
              </span>
            </button>
          );
        })}
        {/* Free-text option: the user names the relationship themselves. */}
        <label
          className={`flex cursor-text items-center gap-2.5 rounded-lg p-2.5 ring-1 transition ${
            type === 'other' ? 'bg-brand/5 ring-2 ring-brand' : 'ring-black/15 hover:bg-black/[0.03]'
          }`}
        >
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ${TYPE_BADGE}`}>
            <RELATIONSHIPS.other.icon size={15} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">Something else</span>
            <input
              value={label}
              onFocus={() => setType('other')}
              onChange={(e) => {
                setLabel(e.target.value);
                setType('other');
              }}
              maxLength={40}
              placeholder="Describe it in your own words"
              className="mt-0.5 w-full rounded bg-transparent text-xs outline-none placeholder:text-black/50"
            />
          </span>
        </label>
      </div>

      {info && (
        <div className="mt-4">
          <label className="text-sm font-semibold" htmlFor="rel-context">
            {info.contextPrompt} <span className="text-red-700">*</span>
          </label>
          <textarea
            id="rel-context"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder={info.placeholder}
            rows={2}
            maxLength={160}
            className="mt-1 w-full resize-none rounded-md px-3 py-2 text-sm ring-1 ring-black/30 outline-none focus:ring-2 focus:ring-brand"
          />
          <div className="flex justify-between text-xs text-black/50">
            <span>{name} will see this and can describe it in their own words.</span>
            <span>{context.length}/160</span>
          </div>
        </div>
      )}

      {info && (
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold">
            How well do you know {name}? <span className="text-red-700">*</span>
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {DEPTH_ORDER.map((d) => (
              <button
                type="button"
                key={d}
                onClick={() => setDepth(d)}
                className={`rounded-lg p-2 text-left ring-1 transition ${
                  depth === d ? 'bg-brand/5 ring-2 ring-brand' : 'ring-black/15 hover:bg-black/[0.03]'
                }`}
              >
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${DEPTHS[d].bar}`} />
                  {DEPTHS[d].label}
                </span>
                <span className="block text-xs leading-snug text-black/60">{DEPTHS[d].description}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {showNote && info && (
        <div className="mt-4">
          <label className="text-sm font-semibold" htmlFor="rel-note">
            Add a note <span className="font-normal text-black/50">(optional)</span>
          </label>
          <textarea
            id="rel-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            maxLength={300}
            placeholder={`e.g. Great to meet you — I'd love to hear more about your work.`}
            className="mt-1 w-full resize-none rounded-md px-3 py-2 text-sm ring-1 ring-black/30 outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!valid}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
