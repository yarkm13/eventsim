import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { DEFAULTS, parseParams, resolveParams, serializeParams, type ParamKey, type Params } from './params.ts';

/**
 * Parameters mirrored in the address bar. What the player asked for is kept apart from what
 * is in use, so typing "1" on the way to "12" does not permanently cut the fields that depend on it.
 */
export function useUrlParams() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [wanted, setWanted] = useState<Params>(() => parseParams(search));
  const params = useMemo(() => resolveParams(wanted), [wanted]);
  const written = useRef(search);
  const edited = useRef(false);

  // Back, forward, or a link to the same page with other parameters.
  useEffect(() => {
    if (search === written.current) return;
    written.current = search;
    edited.current = false;
    setWanted(parseParams(search));
  }, [search]);

  // Browsers limit how often history may change, so wait for a pause in typing.
  useEffect(() => {
    if (!edited.current) return;
    const timer = setTimeout(() => {
      const query = serializeParams(params, false);
      const next = query === '' ? '' : `?${query}`;
      if (next === written.current) return;
      written.current = next;
      navigate({ pathname, search: next }, { replace: true, preventScrollReset: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [params, pathname, navigate]);

  return {
    params,
    set: (key: ParamKey, value: number) => {
      edited.current = true;
      setWanted((w) => ({ ...w, [key]: value }));
    },
    reset: () => {
      edited.current = true;
      setWanted({ ...DEFAULTS });
    },
  };
}
