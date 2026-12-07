"use client";

import { useState } from "react";
import { filters, projectPhotos, projects } from "@/lib/content";
import { finePointer } from "@/lib/motion";
import { Dialog } from "../Dialog";
import { ContactButton } from "../contact/ContactButton";

type Project = (typeof projects)[number];

function Mock({ mock }: { mock: Project["mock"] }) {
  const photo = projectPhotos[mock];
  return (
    <div className={`mock-inner m-${mock}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- remote Unsplash photo, sized by URL */}
      <img className="mock-img" src={photo.src} alt={photo.alt} loading="lazy" decoding="async" data-speed="0.06" />
    </div>
  );
}

function WorkCard({ p, onOpen }: { p: Project; onOpen: () => void }) {
  // 3D tilt + the "View ↗" bubble that follows the pointer, both through CSS variables.
  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (!finePointer()) return;
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2) + "deg");
    card.style.setProperty("--rx", ((0.5 - (e.clientY - r.top) / r.height) * 6).toFixed(2) + "deg");
    const mock = card.querySelector<HTMLElement>(".mock")!;
    const mr = mock.getBoundingClientRect();
    mock.style.setProperty("--mx", (e.clientX - mr.left).toFixed(1) + "px");
    mock.style.setProperty("--my", (e.clientY - mr.top).toFixed(1) + "px");
  };
  const leave = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <article className="work-card" data-cat={p.cat} onPointerMove={move} onPointerLeave={leave}>
      <div className="mock">
        <Mock mock={p.mock} />
        <span className="work-cursor">View ↗</span>
      </div>
      <div className="work-meta">
        <div>
          <span className="cat">{p.catLabel}</span>
          <h3>{p.title}</h3>
          <p className="work-desc">{p.desc}</p>
        </div>
        <button className="work-link" onClick={onOpen}>
          View project <span>↗</span>
        </button>
      </div>
    </article>
  );
}

export function WorkGrid({ head }: { head: React.ReactNode }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [project, setProject] = useState<Project | null>(null);

  return (
    <>
      <div className="work-head">
        {head}
        <div className="filters" role="group" aria-label="Filter projects">
          {filters.map((f) => (
            <button key={f.id} className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="work-grid">
        {projects.map((p, i) => (
          <div
            key={p.title}
            className="work-item"
            data-reveal=""
            hidden={!(filter === "all" || filter === p.cat)}
            style={i % 2 ? ({ "--d": "120ms" } as React.CSSProperties) : undefined}
          >
            <WorkCard p={p} onOpen={() => setProject(p)} />
          </div>
        ))}
      </div>

      <Dialog open={!!project} onClose={() => setProject(null)} labelledBy="p-title">
        {project && (
          <>
            <div className="p-mock">
              <div className="mock">
                <Mock mock={project.mock} />
              </div>
            </div>
            <p className="label">{project.catLabel}</p>
            <h2 className="p-title" id="p-title">
              {project.title}
            </h2>
            <p className="p-desc">{project.desc}</p>
            <p className="note">Demonstration project. Replace with a real case study before publishing.</p>
            <ContactButton className="btn btn--solid" before={() => setProject(null)}>
              Start a similar project
            </ContactButton>
          </>
        )}
      </Dialog>
    </>
  );
}
