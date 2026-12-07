"use client";

import { useEffect } from "react";
import { clamp, easeOut, finePointer, onHeroReveal, prefersReducedMotion, signalPageReady } from "@/lib/motion";

// Renders nothing. Must be rendered INSIDE the page (last child of page.tsx), not in the root
// layout: in the App Router the page segment hydrates after the layout, and changing classes or
// styles on page elements before they hydrate triggers a hydration-mismatch error.
//
// Adds page-wide motion to the server-rendered markup:
//  - scroll reveals ([data-reveal], [data-split], [data-letters]) → toggles `.is-in`
//  - count-up numbers ([data-count])
//  - magnetic buttons (.magnetic)
//  - parallax: scroll ([data-speed="0.08"]) and pointer ([data-depth="12"]) across the whole page
//  - the hero entrance, when <Preloader/> signals via requestHeroReveal()
export function Effects() {
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const fine = finePointer();

    function countUp(el: HTMLElement) {
      el.dataset.done = "1";
      const to = Number(el.dataset.count);
      const suffix = el.dataset.suffix ?? "";
      if (reduce) return void (el.textContent = to + suffix);
      const t0 = performance.now();
      const f = (now: number) => {
        const p = clamp((now - t0) / 1800, 0, 1);
        el.textContent = Math.round(to * easeOut(p)) + suffix;
        if (p < 1) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }

    // Reveal on enter; hide again when it leaves through the bottom so it replays on scroll-up.
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
          const el = target as HTMLElement;
          if (isIntersecting) {
            el.classList.add("is-in");
            if (el.dataset.count && !el.dataset.done) countUp(el);
          } else if (boundingClientRect.top > 0) {
            el.classList.remove("is-in");
          }
        }),
      { threshold: 0.2, rootMargin: "0px 0px -6% 0px" },
    );

    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal], [data-split], [data-count], [data-letters]"),
    ).filter((el) => !el.closest(".hero"));
    targets.forEach((el) => {
      if (reduce) {
        el.classList.add("is-in");
        if (el.dataset.count) countUp(el);
      } else io.observe(el);
    });

    const cleanups: (() => void)[] = [() => io.disconnect()];

    // Hero entrance: runs when <Preloader/> finishes (or immediately if it already has).
    cleanups.push(
      onHeroReveal(() => {
        document.body.classList.add("loaded");
        document.querySelectorAll(".hero [data-reveal], .hero-title").forEach((el) => el.classList.add("is-in"));
      }),
    );

    if (fine) {
      // Magnetic buttons via event delegation (works for buttons rendered later too).
      let current: HTMLElement | null = null;
      const onMove = (e: PointerEvent) => {
        const el = (e.target as Element).closest<HTMLElement>(".magnetic");
        if (current && current !== el) current.style.transform = "";
        current = el;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${(x * 0.22).toFixed(1)}px, ${(y * 0.32).toFixed(1)}px)`;
      };
      document.addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => document.removeEventListener("pointermove", onMove));

      // Page-wide pointer parallax → --px / --py (-0.5…0.5) on <html>. Every element inherits them:
      // the hero .flow already reads them, and [data-depth] layers use them in globals.css.
      const root = document.documentElement;
      const onPointer = (e: PointerEvent) => {
        root.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(3));
        root.style.setProperty("--py", (e.clientY / innerHeight - 0.5).toFixed(3));
      };
      addEventListener("pointermove", onPointer, { passive: true });
      cleanups.push(() => removeEventListener("pointermove", onPointer));
    }

    // Scroll parallax: each [data-speed] element drifts by (distance from viewport centre × speed).
    // It is measured on its parent, so its own movement never feeds back into the maths.
    // Writes --sy, which globals.css turns into `translate` (leaving `transform` free for reveals).
    if (!reduce) {
      const layers = Array.from(document.querySelectorAll<HTMLElement>("[data-speed]"));
      let ticking = false;
      const frame = () => {
        ticking = false;
        const vh = innerHeight;
        for (const el of layers) {
          const r = (el.parentElement ?? el).getBoundingClientRect();
          if (r.bottom < -200 || r.top > vh + 200) continue; // off-screen: skip
          const center = r.top + r.height / 2 - vh / 2;
          el.style.setProperty("--sy", (center * -Number(el.dataset.speed)).toFixed(1) + "px");
        }
      };
      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(frame);
        }
      };
      frame();
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
      cleanups.push(() => {
        removeEventListener("scroll", onScroll);
        removeEventListener("resize", onScroll);
      });
    }

    signalPageReady(); // the page has hydrated: safe for other islands to touch its DOM

    return () => cleanups.forEach((c) => c());
  }, []);

  return null;
}
