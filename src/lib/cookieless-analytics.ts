/**
 * GoatCounter pageviews and click events.
 *
 * The public site code is nextrend-wmp
 * (https://nextrend-wmp.goatcounter.com/count). Bolt hosting cannot reliably
 * set build env vars, and .env files are gitignored, so an unset or empty
 * VITE_GOATCOUNTER_CODE uses that code. Set the variable to another site code
 * to override it, or to `off` to load nothing.
 *
 * There is no first-party /collect beacon.
 */

const DEFAULT_GOATCOUNTER_CODE = 'nextrend-wmp';

function goatCounterCode(): string {
  const code = (import.meta.env.VITE_GOATCOUNTER_CODE as string | undefined)?.trim() ?? '';
  if (!code) return DEFAULT_GOATCOUNTER_CODE;
  if (/^off$/i.test(code)) return '';
  if (!/^[a-z0-9-]+$/i.test(code)) return '';
  return code;
}

type GoatCounterApi = {
  count?: (vars?: { path?: string; event?: boolean }) => void;
};

const pendingEvents: string[] = [];

function goatCounterApi(): GoatCounterApi | undefined {
  return (window as Window & { goatcounter?: GoatCounterApi }).goatcounter;
}

function flushGoatEvents(): void {
  const count = goatCounterApi()?.count;
  if (typeof count !== 'function') return;
  while (pendingEvents.length > 0) {
    const path = pendingEvents.shift();
    if (path) count({ path, event: true });
  }
}

function loadGoatCounter(code: string): void {
  if (document.querySelector('script[data-cookieless-analytics="goatcounter"]')) return;
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = `https://${code}.goatcounter.com/count`;
  script.dataset.cookielessAnalytics = 'goatcounter';
  script.addEventListener('load', flushGoatEvents);
  document.head.appendChild(script);
}

/** Count a click as a GoatCounter event. No-op when analytics is off. */
export function trackGoatEvent(path: string): void {
  if (typeof window === 'undefined' || !goatCounterCode()) return;
  const count = goatCounterApi()?.count;
  if (typeof count !== 'function') {
    pendingEvents.push(path);
    return;
  }
  count({ path, event: true });
}

/** Start optional GoatCounter once on the client. Safe to call from useEffect. */
export function startCookielessAnalytics(): () => void {
  if (typeof window === 'undefined') return () => {};

  const code = goatCounterCode();
  if (!code) return () => {};

  loadGoatCounter(code);

  const onRoute = () => {
    const gc = (window as Window & { goatcounter?: { count?: () => void } }).goatcounter;
    if (gc && typeof gc.count === 'function') gc.count();
  };

  window.addEventListener('popstate', onRoute);
  window.addEventListener('mealplan-ad-route', onRoute);
  return () => {
    window.removeEventListener('popstate', onRoute);
    window.removeEventListener('mealplan-ad-route', onRoute);
  };
}
