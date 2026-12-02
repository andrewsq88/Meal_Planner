import { isAuthOrPaymentPath } from '../lib/routes';

/**
 * ClickBank offers for weeklymealplan.space.
 * Hop links use the unencrypted form from ClickBank's HopLinks Guide so a
 * later swap to encrypted HopLinks happens in this file only.
 * https://hop.clickbank.net/?affiliate=asq88&vendor=VENDORID&tid=PLACEMENT
 */
export const CLICKBANK_AFFILIATE = 'asq88';

export const AFFILIATE_LABEL = 'Partner pick · affiliate link';

export const AFFILIATE_DISCLOSURE =
  'Partner link. If you buy through it, we may earn a commission. The price you pay does not change.';

export type AffiliateId = 'jmrosa2' | 'plantbc';

export type AffiliatePlacement =
  | 'planner'
  | 'start'
  | 'meal-prep'
  | 'printable'
  | 'dinner-plan'
  | 'cheap-plan'
  | 'suggestions-vegan';

export interface AffiliateImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface AffiliateOffer {
  vendorId: AffiliateId;
  name: string;
  blurb: string;
  image: AffiliateImage;
}

/**
 * Product images are the vendors' own graphics from their public affiliate
 * pages, saved in this repo. They are not hotlinked.
 * jmrosa2: https://simpleslimkitchen.com/affiliates/
 * plantbc: https://plantbasedresource.com/vegan-affiliate-program-promote-our-plant-based-ebooks-earn-high-commissions/
 */
export const AFFILIATE_OFFERS: Record<AffiliateId, AffiliateOffer> = {
  jmrosa2: {
    vendorId: 'jmrosa2',
    name: 'The Simple Slim Kitchen',
    blurb: 'A 30-day meal plan with recipes, shopping lists and prep routines.',
    image: {
      src: '/affiliates/simple-slim-kitchen.webp',
      width: 1122,
      height: 1402,
      alt: 'The Simple Slim Kitchen product image: a cookbook cover, a sample week meal plan, and a grocery list.',
    },
  },
  plantbc: {
    vendorId: 'plantbc',
    name: 'The Complete Plant-Based Recipe Cookbook',
    blurb: '200+ plant-based recipes and a 30-day meal plan.',
    image: {
      src: '/affiliates/plant-based-recipe-cookbook.webp',
      width: 700,
      height: 382,
      alt: 'The Complete Plant-Based Recipe Cookbook on a tablet, next to a 30-day vegan meal plan and smoothie recipes.',
    },
  },
};

/** One in-content unit, inserted before this heading so it stays out of the ad slots. */
export const GUIDE_AFFILIATE_PLACEMENTS: Partial<
  Record<string, { offerId: AffiliateId; placement: AffiliatePlacement; beforeHeading: string }>
> = {
  '/meal-prep-shopping-list': {
    offerId: 'jmrosa2',
    placement: 'meal-prep',
    beforeHeading: 'Meal prep tips that save time',
  },
  '/printable-weekly-meal-planner': {
    offerId: 'jmrosa2',
    placement: 'printable',
    beforeHeading: 'Tips for keeping the habit going',
  },
  '/7-day-dinner-plan': {
    offerId: 'jmrosa2',
    placement: 'dinner-plan',
    beforeHeading: 'Tips for sticking to your dinner plan',
  },
  '/cheap-weekly-meal-plan': {
    offerId: 'plantbc',
    placement: 'cheap-plan',
    beforeHeading: 'Budget-friendly shopping habits',
  },
};

/**
 * One sponsored button on /links. Swap the URL here.
 * Set enabled to false to remove the button from the page.
 */
export const SOCIAL_SMARTLINK_ENABLED = true;

export const SOCIAL_SMARTLINK_URL = 'https://asiafilm.org/4/a0401550c42f41dfd94cf8b29e3f3aab';

const UPGRADE_ROUTE = /\/upgrade(?:\/|$|\?|#)/i;

/** Auth, account, payment, checkout, and upgrade routes stay free of units. */
export function affiliateUnitsAllowed(pathname: string): boolean {
  return !isAuthOrPaymentPath(pathname) && !UPGRADE_ROUTE.test(pathname);
}

export function affiliateHopLink(vendorId: string, placement: string): string {
  const params = new URLSearchParams();
  params.set('affiliate', CLICKBANK_AFFILIATE);
  params.set('vendor', vendorId);
  params.set('tid', placement);
  return `https://hop.clickbank.net/?${params.toString()}`;
}

/** Vegan or plant-based recipe search, not a mixed suggestion list. */
export function isVeganSuggestionQuery(query: string): boolean {
  return /\b(vegan|plant[-\s]?based)\b/i.test(query);
}
