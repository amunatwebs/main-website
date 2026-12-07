"use client";

import { useEffect, useRef } from "react";
import { finePointer, prefersReducedMotion } from "@/lib/motion";

// Endless text strip. Speeds up while the page scrolls, slows on hover.
export function Marquee({ items, theme, reverse = false }: { items: string[]; theme: string; reverse?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const m = root.current!, t = track.current!, g = group.current!;
    const base = prefersReducedMotion() ? 0 : 64; // px per second
    const dir = reverse ? -1 : 1;
    let w = 1, pos = 0, boost = 0, velocity = 0, hover = false, lastY = scrollY, last = performance.now(), raf = 0;

    const measure = () => (w = g.getBoundingClientRect().width || 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(g);

    const enter = () => (hover = true), leave = () => (hover = false);
    if (finePointer()) {
      m.addEventListener("pointerenter", enter);
      m.addEventListener("pointerleave", leave);
    }

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      velocity = Math.max(velocity * 0.92, Math.abs(scrollY - lastY));
      lastY = scrollY;
      boost += (Math.min(velocity, 90) * 3 - boost) * 0.12;
      pos = (pos + dir * ((hover ? base * 0.3 : base) + boost) * dt) % w;
      if (pos < 0) pos += w;
      t.style.transform = `translate3d(${-pos}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      m.removeEventListener("pointerenter", enter);
      m.removeEventListener("pointerleave", leave);
    };
  }, [reverse]);

  const content = items.flatMap((s, i) => [<span key={`s${i}`}>{s}</span>, <b key={`b${i}`}>•</b>]);
  return (
    <div ref={root} className={`marquee ${theme}${reverse ? " rev" : ""}`} aria-hidden="true">
      <div className="track" ref={track}>
        <div className="group" ref={group}>
          {content}
        </div>
        <div className="group">{content}</div>
      </div>
    </div>
  );
}
