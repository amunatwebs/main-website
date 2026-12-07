"use client";

import { useEffect, useRef } from "react";
import { finePointer } from "@/lib/motion";

// Custom pointer for mouse/trackpad users: a dot pinned to the hotspot plus a ring that trails it.
// Both use mix-blend-mode: difference, so they stay visible on every section colour.
//
// - Over links, buttons and other controls the ring grows and the dot fades.
// - Pressing the button tightens the ring.
// - Over the project mock-ups the custom cursor hides (the "View ↗" bubble takes over).
// - Over text fields and while a dialog is open the native pointer comes back.
// Touch screens and reduced motion keep the normal pointer (no JS, nothing rendered).

const INTERACTIVE = "a,button,summary,label,select,[role=button],.magnetic";
const NATIVE = "input,textarea,[contenteditable=true]"; // keep the text caret
const HIDDEN = ".work-card .mock";

export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current, ring = ringRef.current;
    if (!dot || !ring || !finePointer()) return;

    const root = document.documentElement;
    root.classList.add("has-cursor");

    let x = -100, y = -100, rx = x, ry = y, raf = 0, seen = false;

    const loop = () => {
      // Ring eases towards the pointer; stop the loop once it has caught up.
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ring.style.translate = `${rx.toFixed(1)}px ${ry.toFixed(1)}px`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const setState = (target: Element | null) => {
      const modal = !!document.querySelector("dialog[open]");
      const native = modal || !!target?.closest(NATIVE);
      const hidden = native || !!target?.closest(HIDDEN);
      root.classList.toggle("has-cursor", !native);
      root.classList.toggle("cursor-hidden", hidden);
      root.classList.toggle("cursor-hover", !hidden && !!target?.closest(INTERACTIVE));
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      x = e.clientX;
      y = e.clientY;
      dot.style.translate = `${x}px ${y}px`;
      if (!seen) {
        // First move: snap the ring to the pointer instead of flying in from the corner.
        seen = true;
        rx = x;
        ry = y;
      }
      root.classList.add("cursor-on");
      setState(e.target as Element);
      kick();
    };
    const onDown = () => root.classList.add("cursor-down");
    const onUp = () => root.classList.remove("cursor-down");
    const onLeave = () => root.classList.remove("cursor-on");

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown);
    addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      root.classList.remove("has-cursor", "cursor-on", "cursor-hover", "cursor-hidden", "cursor-down");
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
