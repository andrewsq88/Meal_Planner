import { Moon, Sun, UtensilsCrossed } from 'lucide-react';
import { SOCIAL_SMARTLINK_ENABLED, SOCIAL_SMARTLINK_URL } from '../config/affiliates';
import { OTHER_SITES, SOCIAL_BIO_UTM, otherSiteHref } from '../config/other-sites';
import { GUIDE_PAGES } from '../content/guides';
import { trackGoatEvent } from '../lib/cookieless-analytics';
import { GuideBanner, useGuideBanners } from './GuideBanners';
import { SiteFooter } from './SiteFooter';

interface LinksPageProps {
  pathname: string;
  dark: boolean;
  onToggleDark: () => void;
}

const FIRST_GUIDES = GUIDE_PAGES.slice(0, 3);
const REST_GUIDES = GUIDE_PAGES.slice(3);

function GuideCards({ pages }: { pages: readonly (typeof GUIDE_PAGES)[number][] }) {
  return (
    <ul className="mt-3 space-y-3">
      {pages.map((page) => (
        <li key={page.path}>
          <a
            href={page.path}
            className="block min-h-11 rounded-2xl border border-amber-100 bg-white px-4 py-3 shadow-sm transition-colors hover:border-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 dark:border-stone-700 dark:bg-stone-800 dark:hover:border-stone-500"
          >
            <span className="block text-base font-bold leading-snug text-stone-800 dark:text-stone-100">
              {page.h1}
            </span>
            <span className="mt-1 block text-sm leading-snug text-stone-600 dark:text-stone-300">
              {page.description}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function LinksPage({ pathname, dark, onToggleDark }: LinksPageProps) {
  const narrow = useGuideBanners(pathname);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/30 to-rose-50/20 dark:from-stone-900 dark:via-stone-900 dark:to-stone-900 transition-colors duration-300 flex flex-col">
      <header className="bg-white/80 dark:bg-stone-900/90 backdrop-blur-sm border-b border-amber-100 dark:border-stone-700">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <a
            href="/"
            className="flex items-center gap-2 min-w-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            <span className="w-9 h-9 shrink-0 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
              <UtensilsCrossed className="w-5 h-5 text-white" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-extrabold text-stone-800 dark:text-stone-100 leading-tight truncate">
                Weekly Menu
              </span>
              <span className="block text-xs text-stone-500 dark:text-stone-400 font-medium">Weekly meal planner</span>
            </span>
          </a>
          <button
            type="button"
            onClick={onToggleDark}
            className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-stone-600 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-stone-700 border border-amber-200 dark:border-stone-600 bg-amber-50 dark:bg-stone-800 transition-all duration-200"
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-lg mx-auto w-full px-4 pt-8 pb-10">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-stone-800 dark:text-stone-100 text-balance">
            Weekly Meal Plan
          </h1>
          <p className="mt-2 text-base leading-relaxed text-stone-700 dark:text-stone-200">
            Free weekly meal plans and recipes.
          </p>
          <a
            href="/start"
            data-cta="app"
            onClick={() => trackGoatEvent('cta-app')}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-amber-800 to-orange-700 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-amber-200 transition-all duration-200 hover:from-amber-900 hover:to-orange-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-900"
          >
            Start planning
          </a>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
            Open the planner to lay out breakfast, lunch, and dinner for the week, or pick a guide below.
          </p>

          <section aria-labelledby="meal-plan-guides" className="mt-8">
            <h2 id="meal-plan-guides" className="text-lg font-extrabold text-stone-800 dark:text-stone-100">
              Meal planning guides
            </h2>
            <GuideCards pages={FIRST_GUIDES} />
            <GuideBanner index={0} narrow={narrow} pathname={pathname} />
            <GuideCards pages={REST_GUIDES} />
            <GuideBanner index={1} narrow={narrow} pathname={pathname} />
          </section>

          <section aria-labelledby="more-from-nextrend" className="mt-8">
            <h2 id="more-from-nextrend" className="text-lg font-extrabold text-stone-800 dark:text-stone-100">
              More from NexTrend
            </h2>
            <ul className="mt-3 space-y-2">
              {OTHER_SITES.map((site) => (
                <li key={site.id}>
                  <a
                    href={otherSiteHref(site.url, SOCIAL_BIO_UTM)}
                    onClick={() => trackGoatEvent(`outbound-${site.id}`)}
                    className="flex min-h-11 items-center rounded-2xl border border-amber-100 bg-white px-4 py-3 text-base font-semibold text-stone-800 underline decoration-stone-300 underline-offset-2 hover:border-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:decoration-stone-500"
                  >
                    {site.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {SOCIAL_SMARTLINK_ENABLED ? (
            <p className="mt-8 text-center">
              <a
                href={SOCIAL_SMARTLINK_URL}
                rel="sponsored nofollow noopener noreferrer"
                target="_blank"
                aria-describedby="sponsored-disclosure"
                onClick={() => trackGoatEvent('sponsored-click')}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-700 hover:border-stone-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200"
              >
                Sponsored link
              </a>
              <span id="sponsored-disclosure" className="mt-1 block text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                Ad: offers from our advertising partner
              </span>
            </p>
          ) : null}
        </div>
      </main>

      <SiteFooter
        pathname={pathname}
        hideOtherSites
        className="border-t border-amber-100 dark:border-stone-700 py-5"
      />
    </div>
  );
}
