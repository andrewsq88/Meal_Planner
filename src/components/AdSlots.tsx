import { useEffect, useState, type ReactNode } from 'react';
import {
  AD_LABEL_GAP,
  AD_LABEL_HEIGHT,
  MOBILE_BANNER_QUERY,
  NATIVE_SLOT,
  bannerAtOptions,
  bannerInvokeSrc,
  bannersForViewport,
  isAdRouteBlocked,
  locationKey,
  mountBannersInOrder,
  reservedSlotHeight,
  type BannerPlacement,
} from '../lib/adsterra';
import { useAdConsent } from '../hooks/useAdConsent';
import { useNoFillCollapse } from '../hooks/useNoFillCollapse';
import { adsEnabled } from '../lib/ads-enabled';

const NEAR_VIEWPORT = '200px 0px';

function AdvertisementLabel() {
  return (
    <p
      className="text-stone-700 dark:text-stone-200"
      style={{
        height: AD_LABEL_HEIGHT,
        lineHeight: `${AD_LABEL_HEIGHT}px`,
        margin: `0 0 ${AD_LABEL_GAP}px`,
        textAlign: 'center',
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.04em',
      }}
    >
      Advertisement
    </p>
  );
}

function useNarrowViewport(): boolean {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(MOBILE_BANNER_QUERY).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(MOBILE_BANNER_QUERY);
    const sync = () => setNarrow(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return narrow;
}

function useAdsAllowed(): boolean {
  const [allowed, setAllowed] = useState(() => !isAdRouteBlocked());

  useEffect(() => {
    const sync = () => setAllowed(!isAdRouteBlocked(locationKey()));
    window.addEventListener('mealplan-ad-route', sync);
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);

    if (!window.__mealplanHistoryWrapped) {
      const push = history.pushState.bind(history);
      const replace = history.replaceState.bind(history);
      history.pushState = (...args: Parameters<History['pushState']>) => {
        push(...args);
        window.dispatchEvent(new Event('mealplan-ad-route'));
      };
      history.replaceState = (...args: Parameters<History['replaceState']>) => {
        replace(...args);
        window.dispatchEvent(new Event('mealplan-ad-route'));
      };
      window.__mealplanHistoryWrapped = true;
    }

    sync();
    return () => {
      window.removeEventListener('mealplan-ad-route', sync);
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  return allowed;
}

function afterPageLoad(run: () => void): () => void {
  if (document.readyState === 'complete') {
    run();
    return () => {};
  }
  window.addEventListener('load', run, { once: true });
  return () => window.removeEventListener('load', run);
}

function boxIsHidden(el: Element): boolean {
  return getComputedStyle(el).display === 'none';
}

function whenNearViewport(el: Element): { done: Promise<void>; cancel: () => void } {
  let observer: IntersectionObserver | null = null;
  const done = new Promise<void>((resolve) => {
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer?.disconnect();
        resolve();
      },
      { root: null, rootMargin: NEAR_VIEWPORT, threshold: 0 },
    );
    observer.observe(el);
  });
  return { done, cancel: () => observer?.disconnect() };
}

function injectNativeScript() {
  const container = document.getElementById(NATIVE_SLOT.containerId);
  if (!container || document.querySelector(`script[src="${NATIVE_SLOT.scriptSrc}"]`)) return;
  const script = document.createElement('script');
  script.src = NATIVE_SLOT.scriptSrc;
  script.async = true;
  script.setAttribute('data-cfasync', 'false');
  container.insertAdjacentElement('beforebegin', script);
}

function mountBanner(banner: BannerPlacement): Promise<void> {
  const frame = document.querySelector(`[data-ad-slot="${banner.slot}"] [data-ad-frame]`);
  if (!(frame instanceof HTMLElement) || frame.querySelector('script') || boxIsHidden(frame)) {
    return Promise.resolve();
  }
  // Set the shared global, then load invoke.js, before any later banner can overwrite it.
  window.atOptions = bannerAtOptions(banner);
  const script = document.createElement('script');
  script.src = bannerInvokeSrc(banner.key);
  script.async = false;
  script.setAttribute('data-cfasync', 'false');
  return new Promise((resolve) => {
    script.onload = () => resolve();
    script.onerror = () => resolve();
    frame.appendChild(script);
  });
}

function AdSection({
  slot,
  unitId,
  width,
  height,
  maxWidth = '100%',
  marginTop = 0,
  children,
}: {
  slot: string;
  unitId?: string;
  width: number | string;
  height: number;
  maxWidth?: number | string;
  marginTop?: number;
  children?: ReactNode;
}) {
  const { ref, collapsed } = useNoFillCollapse(true);
  return (
    <section
      ref={ref}
      data-ad-slot={slot}
      data-ad-unit={unitId}
      data-ad-collapsed={collapsed ? 'true' : 'false'}
      aria-hidden={collapsed ? true : undefined}
      style={{
        position: 'relative',
        zIndex: 0,
        height: collapsed ? 0 : reservedSlotHeight(height),
        overflow: 'hidden',
        marginTop: collapsed ? 0 : marginTop,
      }}
    >
      <AdvertisementLabel />
      <div
        data-ad-frame
        style={{
          width,
          maxWidth,
          height,
          margin: '0 auto',
          overflow: 'hidden',
        }}
      >
        {children}
      </div>
    </section>
  );
}

/**
 * Native sits under the planner. Then 300x250, then either 320x50 (under 768px)
 * or 728x90. Banners mount one after another because they share atOptions.
 * Slots stay in normal flow, above the footer, so they do not cover a CTA or the sign-up dialog.
 * Nothing is rendered until ad consent is accepted. An empty slot collapses after it has had
 * time to fill, so a missed creative does not leave a blank box.
 */
export function AdSlots() {
  const allowed = useAdsAllowed() && adsEnabled();
  const consent = useAdConsent();
  const narrow = useNarrowViewport();
  const banners = bannersForViewport(narrow);

  useEffect(() => {
    if (!allowed || consent !== 'accepted') return;
    let cancelled = false;

    const cancels: Array<() => void> = [];
    const stopLoad = afterPageLoad(() => {
      if (cancelled) return;
      const native = document.querySelector(`[data-ad-slot="${NATIVE_SLOT.slot}"]`);
      if (native) {
        const watch = whenNearViewport(native);
        cancels.push(watch.cancel);
        void watch.done.then(() => {
          if (!cancelled) injectNativeScript();
        });
      }

      void mountBannersInOrder(bannersForViewport(narrow), async (banner) => {
        if (cancelled) return;
        const slot = document.querySelector(`[data-ad-slot="${banner.slot}"]`);
        if (!(slot instanceof HTMLElement) || boxIsHidden(slot)) return;
        const watch = whenNearViewport(slot);
        cancels.push(watch.cancel);
        await watch.done;
        if (cancelled) return;
        await mountBanner(banner);
      });
    });

    return () => {
      cancelled = true;
      stopLoad();
      for (const cancel of cancels) cancel();
    };
  }, [allowed, consent, narrow]);

  if (!allowed || consent !== 'accepted') return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6" style={{ marginTop: 32 }}>
      <AdSection
        slot={NATIVE_SLOT.slot}
        width="100%"
        maxWidth={728}
        height={NATIVE_SLOT.frameHeight}
      >
        <div id={NATIVE_SLOT.containerId} />
      </AdSection>

      {banners.map((banner) => (
        <AdSection
          key={banner.slot}
          slot={banner.slot}
          unitId={banner.unitId}
          width={banner.width}
          height={banner.height}
          marginTop={16}
        />
      ))}
    </div>
  );
}
