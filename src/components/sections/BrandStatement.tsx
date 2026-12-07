"use client";

import { Fragment, useEffect, useRef } from "react";
import { clamp } from "@/lib/motion";
import { brandStrip } from "@/lib/content";

// Words light up one by one as the statement scrolls through the viewport.
export function BrandStatement({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.trim().split(/\s+/);

  useEffect(() => {
    const el = ref.current!;
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".sw"));
    let ticking = false;
    const frame = () => {
      ticking = false;
      const r = el.getBoundingClientRect();
      const vh = innerHeight;
      const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.2), 0, 1);
      spans.forEach((w, i) => (w.style.opacity = (0.22 + 0.78 * clamp(p * spans.length * 1.4 - i, 0, 1)).toFixed(2)));
    };
    const onScroll = () => !ticking && ((ticking = true), requestAnimationFrame(frame));
    frame();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section className="brand theme-light" aria-label="Brand statement">
      <div className="wrap">
        <p className="brand-statement" ref={ref}>
          {/* .sw spans must be direct siblings: CSS colours the last 4 with :nth-last-child */}
          {words.map((w, i) => (
            <Fragment key={i}>
              <span className="sw">{w}</span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
      </div>
      <div className="brand-strip" aria-hidden="true" data-speed="-0.06">
        <div className="brand-track">
          {[...brandStrip, ...brandStrip].map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- decorative marquee photos
            <img key={i} src={src} alt="" loading="lazy" decoding="async" />
          ))}
        </div>
      </div>
    </section>
  );
}
