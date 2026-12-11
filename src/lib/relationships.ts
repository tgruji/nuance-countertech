import {
  BadgeQuestionMark,
  Briefcase,
  Coffee,
  Compass,
  Globe,
  GraduationCap,
  Handshake,
  PenLine,
  Sprout,
  type LucideIcon,
} from 'lucide-react';
import type { Connection, Depth, DepthKey, MetEntry, RelationshipType } from '../types';
import { monthsBetween } from './utils';

export interface RelationshipInfo {
  label: string;
  description: string;
  contextPrompt: string;
  placeholder: string;
  icon: LucideIcon;
}

// Edit this table to change the "how do you know them" vocabulary of the whole app.
// ('met-briefly' and 'online-only' keep their original ids so previously saved data stays valid.)
export const RELATIONSHIPS: Record<RelationshipType, RelationshipInfo> = {
  collaborator: {
    label: 'Collaborator',
    description: 'We have worked on shared projects or outputs.',
    contextPrompt: 'What did you work on together?',
    placeholder: 'e.g. Co-authored the 2025 report on urban mobility data',
    icon: Handshake,
  },
  mentor: {
    label: 'Mentor',
    description: 'They have guided my professional development.',
    contextPrompt: 'How have they mentored you?',
    placeholder: 'e.g. Supervised my undergraduate dissertation',
    icon: Compass,
  },
  mentee: {
    label: 'Mentee',
    description: 'I have guided their professional development.',
    contextPrompt: 'How have you mentored them?',
    placeholder: 'e.g. Mentored them during their summer internship',
    icon: Sprout,
  },
  colleague: {
    label: 'Colleague',
    description: 'We work or worked at the same organisation.',
    contextPrompt: 'Where did you work together?',
    placeholder: 'e.g. Both at Northwind Analytics in 2023, different teams',
    icon: Briefcase,
  },
  classmate: {
    label: 'Classmate',
    description: 'We studied on the same course or programme.',
    contextPrompt: 'Where did you study together?',
    placeholder: 'e.g. Same MPhil cohort at Cambridge',
    icon: GraduationCap,
  },
  'met-briefly': {
    label: 'Event contact',
    description: 'We met at an event, conference or meeting.',
    contextPrompt: 'Where did you meet?',
    placeholder: 'e.g. Chatted after a panel at the Digital Futures Summit',
    icon: Coffee,
  },
  'online-only': {
    label: 'Online contact',
    description: 'We know each other through online interactions.',
    contextPrompt: 'How have you interacted?',
    placeholder: "e.g. We've discussed each other's posts on open data",
    icon: Globe,
  },
  other: {
    label: 'Other',
    description: 'Describe the relationship in your own words.',
    contextPrompt: 'How do you know them?',
    placeholder: 'e.g. We volunteer for the same charity',
    icon: PenLine,
  },
  unspecified: {
    label: 'Not described',
    description: 'Connected without describing the relationship.',
    contextPrompt: '',
    placeholder: '',
    icon: BadgeQuestionMark,
  },
};

/** The preset relationship types offered in the form ('other' is the free-text option). */
export const PRESET_TYPES: RelationshipType[] = [
  'collaborator',
  'mentor',
  'mentee',
  'colleague',
  'classmate',
  'met-briefly',
  'online-only',
];

export const TYPE_BADGE = 'bg-blue-50 text-blue-900 ring-blue-200';

/** The display text for a relationship type, using the user's own wording for 'other'. */
export function relationshipLabel(type: RelationshipType, label?: string): string {
  return type === 'other' && label?.trim() ? label.trim() : RELATIONSHIPS[type].label;
}

export interface DepthInfo {
  label: string;
  description: string;
  badge: string; // classes for pills
  bar: string; // classes for spectrum bars
  /** How many months until Nuance asks you to reconsider the connection. */
  reviewMonths: number;
}

// Edit this table to change the depth scale. Charts, feed filters and renewal use it.
export const DEPTHS: Record<DepthKey, DepthInfo> = {
  'met-briefly': {
    label: 'Met briefly',
    description: 'A short encounter.',
    badge: 'bg-amber-50 text-amber-800 ring-amber-200',
    bar: 'bg-amber-500',
    reviewMonths: 6,
  },
  conversation: {
    label: 'Had a conversation',
    description: 'We have talked properly.',
    badge: 'bg-sky-50 text-sky-800 ring-sky-200',
    bar: 'bg-sky-500',
    reviewMonths: 9,
  },
  'worked-together': {
    label: 'Worked together',
    description: 'We have worked on something together.',
    badge: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
    bar: 'bg-indigo-600',
    reviewMonths: 12,
  },
  regular: {
    label: 'Interacted regularly',
    description: 'We are in regular, ongoing contact.',
    badge: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    bar: 'bg-emerald-600',
    reviewMonths: 18,
  },
  unknown: {
    label: 'Undescribed',
    description: '',
    badge: 'bg-gray-100 text-gray-700 ring-gray-300',
    bar: 'bg-gray-400',
    reviewMonths: 0,
  },
};

/** From least to most involved. */
export const DEPTH_ORDER: Depth[] = ['met-briefly', 'conversation', 'worked-together', 'regular'];
export const DEPTH_KEYS: DepthKey[] = [...DEPTH_ORDER, 'unknown'];

export const depthKey = (d: Depth | null | undefined): DepthKey => d ?? 'unknown';

/** Depth assumed for connections saved before depth was chosen separately. */
export const LEGACY_DEPTH: Record<RelationshipType, Depth | null> = {
  collaborator: 'worked-together',
  mentor: 'regular',
  mentee: 'regular',
  colleague: 'conversation',
  classmate: 'regular',
  'met-briefly': 'met-briefly',
  'online-only': 'conversation',
  other: null,
  unspecified: null,
};

/** Renewal interval when faceted connections are off: no depth to vary it by, so one cycle for all. */
export const UNFACETED_REVIEW_MONTHS = 6;

/** Length of the Met list reflection period; after it, the entry is removed from the list. */
export const MET_REFLECTION_DAYS = 7;

/** A Met list entry whose reflection period is over. It is treated as gone. */
export const isMetExpired = (m: MetEntry, now = Date.now()) => new Date(m.expiresAt).getTime() <= now;

/** With `faceted` false, depth is ignored and every connection is on the same cycle. */
export function isReflectionDue(c: Connection, faceted = true, now = new Date()): boolean {
  if (!faceted) return monthsBetween(c.lastReviewed, now) >= UNFACETED_REVIEW_MONTHS;
  if (c.type === 'unspecified' || !c.depth) return true;
  return monthsBetween(c.lastReviewed, now) >= DEPTHS[c.depth].reviewMonths;
}

export function nextReflectionDate(c: Connection): Date | null {
  if (c.type === 'unspecified' || !c.depth) return null;
  const d = new Date(c.lastReviewed);
  d.setMonth(d.getMonth() + DEPTHS[c.depth].reviewMonths);
  return d;
}

export function descriptionsDiffer(c: Connection): boolean {
  if (c.type === 'unspecified' || c.theirType === null) return false;
  const typeDiffers = relationshipLabel(c.type, c.label) !== relationshipLabel(c.theirType, c.theirLabel);
  const depthDiffers = !!c.theirDepth && c.theirDepth !== c.depth;
  return typeDiffers || depthDiffers;
}
