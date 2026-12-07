"use client";

import { useState } from "react";
import { servicePhotos, services } from "@/lib/content";
import { finePointer } from "@/lib/motion";

const num = (i: number) => String(i + 1).padStart(2, "0");

// Accordion list + sticky coloured panel that shows the selected service.
export function ServicesList() {
  const [open, setOpen] = useState(0);
  const s = services[open];

  return (
    <div className="svc-wrap">
      <aside className="svc-panel" data-tone={s.tone} aria-live="polite">
        <div className="panel-bg" aria-hidden="true">
          {servicePhotos.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- decorative, cross-fades via .on
            <img key={src} src={src} alt="" loading="lazy" decoding="async" className={open === i ? "on" : undefined} />
          ))}
        </div>
        {/* key={open} remounts the text so the .swap entrance animation replays */}
        <span className="panel-num swap" key={`n${open}`}>
          {num(open)}
        </span>
        <div>
          <p className="panel-name swap" key={`t${open}`}>
            {s.name}
          </p>
          <p className="panel-count">
            Service {open + 1} of {services.length}
          </p>
        </div>
      </aside>
      <div className="svc-list">
        {services.map((svc, i) => (
          <div
            key={svc.name}
            className={`svc${open === i ? " open" : ""}`}
            role="button"
            tabIndex={0}
            aria-expanded={open === i}
            onClick={() => setOpen(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOpen(i);
              }
            }}
            onPointerEnter={() => finePointer() && setOpen(i)}
          >
            <div className="svc-row">
              <span className="svc-num">{num(i)}</span>
              <span className="svc-name">{svc.name}</span>
              <span className="svc-arrow" aria-hidden="true">
                +
              </span>
            </div>
            <div className="svc-desc">
              <div>
                <p>{svc.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
