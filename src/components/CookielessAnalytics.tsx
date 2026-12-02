import { useEffect } from 'react';
import { startCookielessAnalytics } from '../lib/cookieless-analytics';

/** Mount once at the app root. Loads GoatCounter unless VITE_GOATCOUNTER_CODE=off. */
export function CookielessAnalytics() {
  useEffect(() => startCookielessAnalytics(), []);
  return null;
}
