/** How long a consented slot may stay open before an empty one collapses. */
export const AD_NO_FILL_MS = 5000;

/**
 * True when an Adsterra banner iframe or native creative is inside the slot.
 * The reserved frame and its empty container do not count.
 */
export function slotHasCreative(root: Element): boolean {
  const frame = root.querySelector('[data-ad-frame]');
  if (!frame) return false;
  if (frame.querySelector('iframe, img, canvas, video, object, embed')) return true;
  const container = frame.querySelector('[id^="container-"]');
  if (!container) return false;
  for (const child of container.children) {
    if (child.tagName === 'SCRIPT') continue;
    return true;
  }
  return false;
}
