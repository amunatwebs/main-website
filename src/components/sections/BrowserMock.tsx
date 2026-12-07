"use client";

import { useRef, useState } from "react";
import { finePointer } from "@/lib/motion";
import { aboutPhoto } from "@/lib/content";

const tabs = ["Design", "Build", "Launch"];

// The little tilting browser in the About section with Design / Build / Launch tabs.
export function BrowserMock() {
  const [screen, setScreen] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const tilt = (e: React.PointerEvent) => {
    const b = ref.current;
    if (!b || !finePointer()) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 10).toFixed(2) + "deg");
    b.style.setProperty("--rx", (-((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(2) + "deg");
  };
  const reset = () => {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  };

  const on = (i: number) => `screen${screen === i ? " on" : ""}`;

  return (
    <div className="about-visual" data-reveal="" style={{ "--d": "150ms" } as React.CSSProperties} onPointerMove={tilt} onPointerLeave={reset}>
      <figure className="about-photo">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote Unsplash photo */}
        <img src={aboutPhoto.src} alt={aboutPhoto.alt} loading="lazy" decoding="async" data-speed="0.08" />
      </figure>
      <div className="browser" ref={ref} data-depth="-8">
        <div className="browser-bar">
          <i />
          <i />
          <i />
          <span className="url">yourbrand.com</span>
        </div>
        <div className="tabs" role="group" aria-label="Preview stage">
          {tabs.map((t, i) => (
            <button key={t} className="tab" aria-pressed={screen === i} onClick={() => setScreen(i)}>
              {t}
            </button>
          ))}
        </div>
        <div className="screens">
          <div className={on(0)}>
            <div className="b ink hero-b" />
            <div className="cols">
              <div className="b slate" />
              <div className="b" />
              <div className="b terra" />
            </div>
            <div className="b thin" />
            <div className="b thin w60" />
          </div>
          <div className={on(1)}>
            <div className="code">
              <i className="ln l w40" />
              <i className="ln w70" />
              <i className="ln w55 ind" />
              <i className="ln b w80 ind" />
              <i className="ln w30 ind" />
              <i className="ln w62" />
              <i className="ln l w45" />
            </div>
            <div className="cols">
              <div className="b" />
              <div className="b sage" />
            </div>
          </div>
          <div className={on(2)}>
            <div className="launch">
              <div className="check">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </div>
              <p className="launch-t">Ready to launch</p>
              <div className="progress">
                <span />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
