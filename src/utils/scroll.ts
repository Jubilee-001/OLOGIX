/**
 * Smooth-scrolls only for explicit menu and anchor clicks.
 * Honors prefers-reduced-motion and relies on CSS scroll-margin-top for the sticky header.
 */
export const SCROLL_TO_ELEMENT_EVENT = 'ologs:scroll-to-element';

export interface ScrollToElementEventDetail {
  target: Element;
}

export function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function announceScrollTarget(target: Element): void {
  window.dispatchEvent(
    new CustomEvent<ScrollToElementEventDetail>(SCROLL_TO_ELEMENT_EVENT, {
      detail: { target },
    })
  );
}

export function scrollToElement(el: Element | null, instant = false): void {
  if (!el || typeof window === 'undefined') return;
  announceScrollTarget(el);
  const behavior: ScrollBehavior =
    instant || isReducedMotionPreferred() ? 'auto' : 'smooth';
  el.scrollIntoView({ behavior, block: 'start' });
}

export function scrollToHash(hash: string, instant = false): void {
  if (typeof window === 'undefined') return;
  const normalized = hash.startsWith('#') ? hash : `#${hash}`;
  if (normalized === '#' || normalized === '#home') {
    const home = document.getElementById('home');
    if (home) announceScrollTarget(home);
    scrollToTop(instant);
    return;
  }
  const target = document.querySelector(normalized);
  if (target) {
    scrollToElement(target, instant);
  }
}

export function scrollToTop(instant = false): void {
  if (typeof window === 'undefined') return;
  const behavior: ScrollBehavior =
    instant || isReducedMotionPreferred() ? 'auto' : 'smooth';
  window.scrollTo({ top: 0, behavior });
}
