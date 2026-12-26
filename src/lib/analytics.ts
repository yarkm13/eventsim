import { useEffect } from 'react';
import { pageTitle } from './catalog.ts';

// GoatCounter: visit counts without cookies. Only the page path is sent, never the simulator
// settings from the query string. Its script ignores localhost and private addresses by itself.
const ENDPOINT = 'https://yarkm13.goatcounter.com/count';
const SCRIPT = 'https://gc.zgo.at/count.js';

interface Hit {
  path: string;
  title: string;
  referrer: string;
  event: boolean;
}

interface GoatCounter {
  no_onload: boolean;
  no_events: boolean;
  get_data?: (hit: Hit) => Record<string, unknown>;
  count?: (hit: Hit) => void;
}

declare global {
  interface Window {
    goatcounter?: GoatCounter;
  }
}

/** Hits made before the script has loaded. */
let waiting: Hit[] = [];
let state: 'off' | 'loading' | 'ready' = 'off';
let firstView = true;

/** Called once at startup in production builds. Until then, and if the script is blocked, nothing is counted. */
export function startAnalytics(): void {
  // The app counts views itself, because the script only sees the first page.
  const counter: GoatCounter = { no_onload: true, no_events: true };
  window.goatcounter = counter;
  state = 'loading';

  const script = document.createElement('script');
  script.async = true;
  script.src = SCRIPT;
  script.dataset.goatcounter = ENDPOINT;
  script.onload = () => {
    const getData = counter.get_data;
    if (!getData || !counter.count) return stop();
    // The script always adds the query string as "q"; that would leak the settings.
    counter.get_data = (hit) => ({ ...getData(hit), q: '' });
    state = 'ready';
    waiting.forEach((hit) => counter.count!(hit));
    waiting = [];
  };
  script.onerror = stop;
  document.head.append(script);
}

function stop(): void {
  state = 'off';
  waiting = [];
}

function send(hit: Hit): void {
  if (state === 'ready') window.goatcounter!.count!(hit);
  else if (state === 'loading') waiting.push(hit);
}

/** Counts a click under `name`, for example "copy-link-costumes". */
export function countClick(name: string): void {
  send({ path: name, title: name, referrer: '', event: true });
}

/** Counts a view whenever `path` changes. The path has no base path and no trailing slash. */
export function usePageViews(path: string): void {
  useEffect(() => {
    // Only the first view came from another site.
    const referrer = firstView && !document.referrer.startsWith(window.location.origin) ? document.referrer : '';
    firstView = false;
    const page = path || '/';
    send({ path: page, title: pageTitle(page), referrer, event: false });
  }, [path]);
}
