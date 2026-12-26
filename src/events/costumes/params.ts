export interface Params {
  costumes: number;
  pieces: number;
  daily: number;
  exchange: number;
  price: number;
  bundle: number;
  bundlePrice: number;
  prize: number;
  days: number;
  owned: number;
  dupes: number;
  players: number;
  seed: number;
}

export type ParamKey = keyof Params;

interface Field {
  label: string;
  min: number;
  max: number;
  fallback: number;
}

/** Keeps every exact calculation and simulation fast enough for a phone. */
export const MAX_TOTAL = 150;

/** Object keys double as URL query keys. Changing one breaks shared links. */
export const FIELDS: Record<ParamKey, Field> = {
  costumes: { label: 'Costumes', min: 1, max: 20, fallback: 6 },
  pieces: { label: 'Pieces per costume', min: 1, max: 30, fallback: 9 },
  daily: { label: 'Free pieces per day', min: 1, max: 50, fallback: 3 },
  exchange: { label: 'Duplicates per exchange', min: 1, max: 10, fallback: 5 },
  price: { label: 'Price of 1 piece', min: 0, max: 1_000_000, fallback: 400 },
  bundle: { label: 'Pieces in a bundle', min: 1, max: 20, fallback: 5 },
  bundlePrice: { label: 'Price of a bundle', min: 0, max: 1_000_000, fallback: 1600 },
  prize: { label: 'Prize for a full collection', min: 0, max: 10_000_000, fallback: 5000 },
  days: { label: 'Days left', min: 0, max: 365, fallback: 30 },
  owned: { label: 'Pieces owned', min: 0, max: MAX_TOTAL, fallback: 0 },
  dupes: { label: 'Duplicates held', min: 0, max: 9, fallback: 0 },
  players: { label: 'Simulated players', min: 100, max: 100_000, fallback: 10_000 },
  seed: { label: 'Seed', min: 0, max: 999_999_999, fallback: 1 },
};

export const PARAM_KEYS = Object.keys(FIELDS) as ParamKey[];

export const DEFAULTS = Object.fromEntries(PARAM_KEYS.map((k) => [k, FIELDS[k].fallback])) as unknown as Params;

export const totalPieces = (p: Params): number => p.costumes * p.pieces;

/** Highest value a field accepts given the others. */
export function maxOf(key: ParamKey, p: Params): number {
  if (key === 'pieces') return Math.min(FIELDS.pieces.max, Math.floor(MAX_TOTAL / p.costumes));
  if (key === 'owned') return totalPieces(p);
  if (key === 'dupes') return p.exchange - 1;
  return FIELDS[key].max;
}

/** Plain decimal numbers only. Fractions are cut; anything else is not a number. */
export function parseNumber(text: string | null): number | null {
  const t = text?.trim() ?? '';
  return /^[+-]?\d+(\.\d+)?$/.test(t) ? Math.trunc(Number(t)) || 0 : null;
}

/** Clamps every field, then the ones that depend on others. */
export function resolveParams(wanted: Params): Params {
  const p = { ...wanted };
  for (const k of PARAM_KEYS) p[k] = Math.min(FIELDS[k].max, Math.max(FIELDS[k].min, p[k]));
  for (const k of ['pieces', 'owned', 'dupes'] as const) p[k] = Math.min(p[k], maxOf(k, p));
  return p;
}

export function parseParams(search: string | URLSearchParams): Params {
  const query = new URLSearchParams(search);
  const p = { ...DEFAULTS };
  for (const k of PARAM_KEYS) p[k] = parseNumber(query.get(k)) ?? DEFAULTS[k];
  return resolveParams(p);
}

/** `all` writes defaults too, so a shared link survives a later change of defaults. */
export function serializeParams(p: Params, all: boolean): string {
  const query = new URLSearchParams();
  for (const k of PARAM_KEYS) if (all || p[k] !== DEFAULTS[k]) query.set(k, String(p[k]));
  return query.toString();
}
