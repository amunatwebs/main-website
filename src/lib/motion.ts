// Browser-only helpers. Call these inside useEffect / event handlers, never at module top level
// (the server has no `window`).

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Mouse/trackpad user who hasn't asked for reduced motion. */
export const finePointer = () =>
  window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion();

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// The menu and both dialogs can each lock scrolling; a counter keeps them from fighting.
let locks = 0;
export function lockScroll(on: boolean) {
  locks = Math.max(0, locks + (on ? 1 : -1));
  document.body.classList.toggle("lock", locks > 0);
}

/** Shared scroll speed (px per frame) — the marquee speeds up while you scroll. */
export const scrollState = { velocity: 0 };

// Hero reveal hand-off. <Preloader/> (root layout) decides *when*; <Effects/> (inside the page)
// does the DOM change — so classes are never added to page elements before React has hydrated
// them (that caused "attributes of the server rendered HTML didn't match" warnings).
let heroRequested = false;
const heroListeners = new Set<() => void>();
export function requestHeroReveal() {
  heroRequested = true;
  heroListeners.forEach((fn) => fn());
}
export function onHeroReveal(fn: () => void) {
  if (heroRequested) fn();
  else heroListeners.add(fn);
  return () => void heroListeners.delete(fn);
}

// Page-hydrated hand-off. <Effects/> (last child of the page) signals once every page element has
// hydrated; islands that touch page DOM wait for it.
let pageReady = false;
const pageListeners = new Set<() => void>();
export function signalPageReady() {
  pageReady = true;
  pageListeners.forEach((fn) => fn());
  pageListeners.clear();
}
export function onPageReady(fn: () => void) {
  if (pageReady) fn();
  else pageListeners.add(fn);
  return () => void pageListeners.delete(fn);
}
