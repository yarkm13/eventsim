import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { ParamSpec, Values } from './params.ts';
import { useHydrated } from './useHydrated.ts';

/**
 * Parameters mirrored in the address bar. What the player asked for is kept apart from what
 * is in use, so typing "1" on the way to "12" does not permanently cut the fields that depend on it.
 * `spec` must keep its identity between renders: a constant of the module, or memoised. A new one,
 * for example with other defaults, reads the address again.
 */
export function useUrlParams<K extends string>(spec: ParamSpec<K>) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const hydrated = useHydrated();
  // The HTML is built with the defaults, so the first render over it must not read the address either.
  // The development server draws each request, so it has to ignore the address the same way.
  const query = hydrated ? search : '';
  const [wanted, setWanted] = useState<Values<K>>(() => spec.parse(query));
  const params = useMemo(() => spec.resolve(wanted), [spec, wanted]);
  const read = useRef({ spec, query });
  const edited = useRef(false);

  // The address right after loading, back, forward, or a link to the same page with other parameters.
  useEffect(() => {
    if (spec === read.current.spec && query === read.current.query) return;
    read.current = { spec, query };
    edited.current = false;
    setWanted(spec.parse(query));
  }, [spec, query]);

  // Browsers limit how often history may change, so wait for a pause in typing.
  useEffect(() => {
    if (!edited.current) return;
    const timer = setTimeout(() => {
      const serialized = spec.serialize(params, false);
      const next = serialized === '' ? '' : `?${serialized}`;
      if (next === read.current.query) return;
      read.current = { spec, query: next };
      navigate({ pathname, search: next }, { replace: true, preventScrollReset: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [spec, params, pathname, navigate]);

  return {
    params,
    set: (key: K, value: number) => {
      edited.current = true;
      setWanted((w) => ({ ...w, [key]: value }));
    },
    reset: () => {
      edited.current = true;
      setWanted({ ...spec.defaults });
    },
  };
}
