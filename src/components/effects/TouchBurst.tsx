"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

// Touch screens only: every tap makes a ripple ring + a small burst of brand-coloured dots.
// (Mouse users get the custom dot + ring cursor instead — see Cursor.tsx.)
//
// Uses the Web Animations API (element.animate): no render loop, GPU-composited
// transform/opacity only, and every node removes itself when its animation finishes.

const COLORS = ["#e07a47", "#d4a72c", "#8fa68f", "#2f6f6d", "#c47c8a"]; // terra, mustard, sage, teal, rose
const DOTS = 8;
const MAX_NODES = 60; // safety cap for very fast multi-finger tapping

export function TouchBurst() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = layer.current!;

    const make = (cls: string, x: number, y: number, size: number, color: string) => {
      const el = document.createElement("span");
      el.className = cls;
      el.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;--c:${color}`;
      root.appendChild(el);
      return el;
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
      if (root.childElementCount > MAX_NODES) return;
      const { clientX: x, clientY: y } = e;
      const hue = COLORS[Math.floor(Math.random() * COLORS.length)];

      // 1. ripple ring
      const ring = make("tb-ring", x, y, 18, hue);
      ring
        .animate(
          [
            { transform: "scale(0.4)", opacity: 0.9 },
            { transform: "scale(5)", opacity: 0 },
          ],
          { duration: 650, easing: "cubic-bezier(.22,1,.36,1)" },
        )
        .finished.then(() => ring.remove());

      // 2. burst of dots flying outward at evenly spread (slightly jittered) angles
      const turn = Math.random() * Math.PI * 2;
      for (let i = 0; i < DOTS; i++) {
        const angle = turn + (i / DOTS) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const dist = 34 + Math.random() * 30;
        const size = 5 + Math.random() * 5;
        const dot = make("tb-dot", x, y, size, COLORS[(i + 1) % COLORS.length]);
        dot
          .animate(
            [
              { transform: "translate(0,0) scale(1)", opacity: 1 },
              { transform: `translate(${Math.cos(angle) * dist}px,${Math.sin(angle) * dist}px) scale(0.2)`, opacity: 0 },
            ],
            { duration: 520 + Math.random() * 220, easing: "cubic-bezier(.22,1,.36,1)" },
          )
          .finished.then(() => dot.remove());
      }
    };

    // passive + pointerdown: never delays scrolling or blocks the tap's own click
    addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      removeEventListener("pointerdown", onDown);
      root.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={layer}
      aria-hidden="true"
      // Tailwind: fixed click-through layer; the child spans are styled with arbitrary variants.
      className="pointer-events-none fixed inset-0 z-[89] overflow-hidden
        [&>.tb-ring]:absolute [&>.tb-ring]:rounded-full [&>.tb-ring]:border-2 [&>.tb-ring]:border-[var(--c)]
        [&>.tb-dot]:absolute [&>.tb-dot]:rounded-full [&>.tb-dot]:bg-[var(--c)]"
    />
  );
}
