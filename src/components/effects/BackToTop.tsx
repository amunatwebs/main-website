"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, prefersReducedMotion } from "@/lib/motion";

const RING = 2 * Math.PI * 20;

export const scrollToTop = () => scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });

// Floating button whose ring fills with page scroll progress.
export function BackToTop() {
  const ringRef = useRef<SVGCircleElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    let ticking = false;
    const frame = () => {
      ticking = false;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      ringRef.current?.style.setProperty("stroke-dashoffset", (RING * (1 - clamp(scrollY / max, 0, 1))).toFixed(2));
      setShow(scrollY > innerHeight * 0.9);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(frame);
      }
    };
    frame();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button className={`backtop${show ? " show" : ""}`} aria-label="Back to top" onClick={scrollToTop}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle className="ring-bg" cx="24" cy="24" r="20" />
        <circle className="ring-fg" ref={ringRef} cx="24" cy="24" r="20" style={{ strokeDasharray: RING, strokeDashoffset: RING }} />
      </svg>
      <span aria-hidden="true">↑</span>
    </button>
  );
}

export function ToTopLink() {
  return (
    <a
      href="#top"
      className="to-top"
      onClick={(e) => {
        e.preventDefault();
        scrollToTop();
      }}
    >
      Back to top <span aria-hidden="true">↑</span>
    </a>
  );
}
