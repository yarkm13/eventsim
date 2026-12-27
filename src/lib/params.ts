// The parameters of an event page: limits, defaults, and their form in the URL.

export interface Field {
  label: string;
  min: number;
  max: number;
  fallback: number;
  /** Digits kept after the decimal point, up to 6. Default 0: whole numbers. */
  decimals?: number;
}

export type Values<K extends string> = Record<K, number>;

export interface ParamSpec<K extends string> {
  /** Object keys double as URL query keys. Changing one breaks shared links. */
  fields: Record<K, Field>;
  keys: K[];
  defaults: Values<K>;
  /** Highest value a field accepts given the others. */
  maxOf: (key: K, values: Values<K>) => number;
  /** Clamps every field, then the ones that depend on others. */
  resolve: (wanted: Values<K>) => Values<K>;
  parse: (search: string | URLSearchParams) => Values<K>;
  /** `all` writes defaults too, so a shared link survives a later change of defaults. */
  serialize: (values: Values<K>, all: boolean) => string;
}

export interface CrossChecks<K extends string> {
  /** Upper limits that depend on other fields. Applied in field order, so list a field after those its limit reads. */
  limits?: Partial<Record<K, (values: Values<K>) => number>>;
  /** For anything `limits` cannot express. Runs last and must return values inside the limits. */
  resolve?: (values: Values<K>) => Values<K>;
}

export function defineParams<K extends string>(
  fields: Record<K, Field>,
  { limits = {}, resolve: finish = (v) => v }: CrossChecks<K> = {},
): ParamSpec<K> {
  const keys = Object.keys(fields) as K[];
  const defaults = Object.fromEntries(keys.map((k) => [k, fields[k].fallback])) as Values<K>;

  const maxOf = (key: K, values: Values<K>) =>
    Math.max(fields[key].min, Math.min(fields[key].max, limits[key]?.(values) ?? Infinity));

  const resolve = (wanted: Values<K>) => {
    const values = { ...wanted };
    for (const k of keys) values[k] = Math.min(fields[k].max, Math.max(fields[k].min, values[k]));
    for (const k of keys) values[k] = Math.min(values[k], maxOf(k, values));
    return finish(values);
  };

  return {
    fields,
    keys,
    defaults,
    maxOf,
    resolve,
    parse: (search) => {
      const query = new URLSearchParams(search);
      const values = { ...defaults };
      for (const k of keys) values[k] = parseNumber(query.get(k), fields[k].decimals) ?? defaults[k];
      return resolve(values);
    },
    serialize: (values, all) => {
      const query = new URLSearchParams();
      for (const k of keys) if (all || values[k] !== defaults[k]) query.set(k, String(values[k]));
      return query.toString();
    },
  };
}

/** Plain decimal numbers only. Digits beyond `decimals` are cut; anything else is not a number. */
export function parseNumber(text: string | null, decimals = 0): number | null {
  const match = /^([+-]?\d+)(\.\d+)?$/.exec(text?.trim() ?? '');
  return match && (Number(match[1] + (match[2] ?? '').slice(0, decimals + 1)) || 0);
}
