import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { ParamSpec, Values } from './params.ts';

/**
 * Parameters mirrored in the address bar. What the player asked for is kept apart from what
 * is in use, so typing "1" on the way to "12" does not permanently cut the fields that depend on it.
 * `spec` must be a constant of the module, not created while rendering.
 */
export function useUrlParams<K extends string>(spec: ParamSpec<K>) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [wanted, setWanted] = useState<Values<K>>(() => spec.parse(search));
  const params = useMemo(() => spec.resolve(wanted), [spec, wanted]);
  const written = useRef(search);
  const edited = useRef(false);

  // Back, forward, or a link to the same page with other parameters.
  useEffect(() => {
    if (search === written.current) return;
    written.current = search;
    edited.current = false;
    setWanted(spec.parse(search));
  }, [spec, search]);

  // Browsers limit how often history may change, so wait for a pause in typing.
  useEffect(() => {
    if (!edited.current) return;
    const timer = setTimeout(() => {
      const query = spec.serialize(params, false);
      const next = query === '' ? '' : `?${query}`;
      if (next === written.current) return;
      written.current = next;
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
