"use client";

import { useEffect, useRef, useState } from "react";
import { stagePhotos, stages } from "@/lib/content";
import { clamp } from "@/lib/motion";
import { stageIcons } from "../Icons";

// Four stages; the line fills and the active stage advances as you scroll through.
export function ProcessStages() {
  const [active, setActive] = useState(0);
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = document.getElementById("process");
    if (!section) return;
    let ticking = false, last = -1;
    const frame = () => {
      ticking = false;
      const r = section.getBoundingClientRect();
      const p = clamp((innerHeight * 0.7 - r.top) / (r.height * 0.75), 0, 1);
      if (fill.current) fill.current.style.transform = `scaleX(${p.toFixed(4)})`;
      const idx = Math.min(stages.length - 1, Math.floor(p * stages.length));
      if (idx !== last) setActive((last = idx));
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
    <div className="stages-wrap">
      <div className="proc-line" aria-hidden="true">
        <span className="proc-line-fill" ref={fill} />
      </div>
      <ol className="stages">
        {stages.map((s, i) => (
          <li key={s.title} data-reveal="" style={{ "--d": `${i * 120}ms` } as React.CSSProperties}>
            <button className={`stage${active === i ? " active" : ""}`} aria-pressed={active === i} onClick={() => setActive(i)}>
              <span className="stage-ico" aria-hidden="true">
                <svg viewBox="0 0 48 48">{stageIcons[s.icon]}</svg>
              </span>
              <span className="stage-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
              <span className="stage-img" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element -- decorative */}
                <img src={stagePhotos[i]} alt="" loading="lazy" decoding="async" data-speed="0.05" />
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
