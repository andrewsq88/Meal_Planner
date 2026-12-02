import { useEffect, useRef, useState } from 'react';
import { AD_NO_FILL_MS, slotHasCreative } from '../lib/ad-fill';

const NEAR_VIEWPORT = '200px 0px';

function isNearViewport(el: Element): boolean {
  const rect = el.getBoundingClientRect();
  return rect.top < window.innerHeight + 200 && rect.bottom > -200;
}

/**
 * Keep a consented slot's reserved height only while it is on screen and
 * still waiting for a creative. Collapse to zero height when nothing fills.
 */
export function useNoFillCollapse(enabled: boolean) {
  const ref = useRef<HTMLElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;

    let stopped = false;
    let timer = 0;
    let observer: IntersectionObserver | null = null;

    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!stopped && !slotHasCreative(el)) setCollapsed(true);
      }, AD_NO_FILL_MS);
    };

    const onNear = () => {
      if (stopped) return;
      setCollapsed(false);
      arm();
    };

    if (isNearViewport(el)) {
      onNear();
    } else {
      setCollapsed(true);
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          onNear();
        },
        { root: null, rootMargin: NEAR_VIEWPORT, threshold: 0 },
      );
      observer.observe(el);
    }

    const mutations = new MutationObserver(() => {
      if (!stopped && slotHasCreative(el)) setCollapsed(false);
    });
    mutations.observe(el, { childList: true, subtree: true });

    return () => {
      stopped = true;
      window.clearTimeout(timer);
      observer?.disconnect();
      mutations.disconnect();
    };
  }, [enabled]);

  return { ref, collapsed };
}
