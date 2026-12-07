"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, easeInOut, prefersReducedMotion, requestHeroReveal } from "@/lib/motion";

// 00 → 100 counter, then slides up and reveals the hero.
export function Preloader() {
  const countRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<"run" | "done" | "gone">("run");

  useEffect(() => {
    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      requestHeroReveal(); // <Effects/> adds the classes once the page has hydrated
    };

    let raf = 0;
    if (prefersReducedMotion()) {
      // setState inside a callback (not directly in the effect body) — see react-hooks/set-state-in-effect
      raf = requestAnimationFrame(() => {
        reveal();
        setPhase("gone");
      });
      return () => cancelAnimationFrame(raf);
    }

    let removeTimer: ReturnType<typeof setTimeout> | undefined;
    const finish = () => {
      setPhase("done");
      reveal();
      removeTimer = setTimeout(() => setPhase("gone"), 1100);
    };
    const t0 = performance.now();
    const run = (now: number) => {
      const p = clamp((now - t0) / 1500, 0, 1);
      if (countRef.current) countRef.current.textContent = String(Math.round(easeInOut(p) * 100)).padStart(2, "0");
      if (p < 1) raf = requestAnimationFrame(run);
      else finish();
    };
    raf = requestAnimationFrame(run);
    // Safety net: background tabs throttle requestAnimationFrame.
    const safety = setTimeout(() => !revealed && finish(), 4000);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      clearTimeout(removeTimer);
    };
  }, []);

  if (phase === "gone") return null;
  return (
    // motion-reduce:hidden (Tailwind) hides it before JS even runs for reduced-motion users.
    <div className={`preloader motion-reduce:hidden${phase === "done" ? " is-done" : ""}`} aria-hidden="true">
      <span className="pre-name">Amunat Webs</span>
      <span className="pre-count" ref={countRef}>
        00
      </span>
    </div>
  );
}
