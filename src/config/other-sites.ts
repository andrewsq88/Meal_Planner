/** Sites linked from the footer. The links page reuses this list with its own UTM tags. */

export interface OtherSite {
  id: string;
  label: string;
  url: string;
}

export const OTHER_SITES: readonly OtherSite[] = [
  {
    id: 'lushlands',
    label: 'LushLands Management',
    url: 'https://www.lushlandsmanagement.com/',
  },
  {
    id: 'daily-pulse',
    label: 'The Daily Pulse',
    url: 'https://thedailypulse.space/',
  },
];

export const FOOTER_SITE_UTM = {
  source: 'mealplan',
  medium: 'crosslink',
  campaign: 'footer-2026-11',
} as const;

export const SOCIAL_BIO_UTM = {
  source: 'social',
  medium: 'bio',
  campaign: 'links',
} as const;

export function otherSiteHref(
  url: string,
  utm: { source: string; medium: string; campaign: string },
): string {
  const href = new URL(url);
  href.searchParams.set('utm_source', utm.source);
  href.searchParams.set('utm_medium', utm.medium);
  href.searchParams.set('utm_campaign', utm.campaign);
  return href.toString();
}
