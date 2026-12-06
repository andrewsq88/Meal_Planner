import { AFFILIATE_FOOTER_DISCLOSURE } from '../config/affiliates';
import { FOOTER_SITE_UTM, OTHER_SITES, otherSiteHref } from '../config/other-sites';
import { GUIDE_PAGES } from '../content/guides';
import { isAuthOrPaymentPath } from '../lib/routes';

interface SiteFooterProps {
  pathname: string;
  className: string;
  hideOtherSites?: boolean;
}

export function SiteFooter({ pathname, className, hideOtherSites = false }: SiteFooterProps) {
  const showOtherSites = !hideOtherSites && !isAuthOrPaymentPath(pathname);
  const showGuides = pathname === '/' || pathname === '';

  return (
    <footer className={className}>
      {showGuides ? (
        <nav aria-labelledby="meal-planning-guides" className="mb-4 px-4">
          <h2
            id="meal-planning-guides"
            className="text-center text-xs font-semibold text-stone-700 dark:text-stone-200"
          >
            Meal planning guides
          </h2>
          <ul className="mt-1 flex flex-col items-center">
            {GUIDE_PAGES.map((page) => (
              <li key={page.path}>
                <a
                  href={page.path}
                  className="inline-flex min-h-11 items-center justify-center px-3 text-center text-xs text-stone-600 underline decoration-stone-300 underline-offset-2 hover:text-stone-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:text-stone-300 dark:decoration-stone-600 dark:hover:text-stone-100"
                >
                  {page.h1}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      {showOtherSites ? (
        <nav aria-labelledby="explore-other-sites" className="mb-3 px-4">
          <h2
            id="explore-other-sites"
            className="text-center text-xs font-semibold text-stone-700 dark:text-stone-200"
          >
            Explore our other sites
          </h2>
          <ul className="mt-1 flex flex-col items-center sm:flex-row sm:flex-wrap sm:justify-center">
            {OTHER_SITES.map((site) => (
              <li key={site.id}>
                <a
                  href={otherSiteHref(site.url, FOOTER_SITE_UTM)}
                  className="inline-flex min-h-11 items-center justify-center px-3 text-center text-xs text-stone-600 underline decoration-stone-300 underline-offset-2 hover:text-stone-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:text-stone-300 dark:decoration-stone-600 dark:hover:text-stone-100"
                >
                  {site.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <nav aria-labelledby="legal-pages" className="mb-3 px-4">
        <h2 id="legal-pages" className="sr-only">
          Legal
        </h2>
        <ul className="flex flex-wrap items-center justify-center gap-x-1">
          {[
            { href: '/advertise', label: 'Partner / Advertise with us' },
            { href: '/privacy', label: 'Privacy' },
            { href: '/terms', label: 'Terms' },
            { href: '/cookies', label: 'Cookies' },
          ].map((item) => {
            const current = (pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname) === item.href;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={current ? 'page' : undefined}
                  className="inline-flex min-h-11 items-center justify-center px-3 text-center text-xs text-stone-600 underline decoration-stone-300 underline-offset-2 hover:text-stone-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 dark:text-stone-300 dark:decoration-stone-600 dark:hover:text-stone-100"
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <p className="mx-auto max-w-3xl px-4 text-center text-xs leading-relaxed text-stone-600 dark:text-stone-300">
        {AFFILIATE_FOOTER_DISCLOSURE}
      </p>
      <p className="mt-3 text-center text-xs text-stone-600 dark:text-stone-300">
        &copy; {new Date().getFullYear()} SQ Consultancy. All rights reserved.
      </p>
    </footer>
  );
}
