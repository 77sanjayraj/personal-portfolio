"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { profile } from "@/content/profile";
import SoundToggle from "./SoundToggle";
import { useFontsReady, useInView } from "./three/helpers";

const ProjectRing = dynamic(() => import("./three/ProjectRing"), { ssr: false });

const projects = profile.projects;

export default function ProjectsSection() {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap);
  const fontsReady = useFontsReady();
  const [active, setActive] = useState(0);
  const onActive = useCallback((i: number) => setActive(i), []);
  const go = (d: number) => setActive((a) => (a + d + projects.length) % projects.length);
  const p = projects[active];

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div
        ref={wrap}
        className="relative aspect-[5/4] w-full"
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        {fontsReady && <ProjectRing projects={projects} active={active} onActive={onActive} running={inView} />}
        <SoundToggle className="absolute top-2 right-2" />
        <p className="pointer-events-none absolute bottom-0 left-0 w-full text-center font-mono text-[11px] text-muted">
          drag the ring · click a card · ← → keys
        </p>
      </div>

      <div aria-live="polite">
        <div className="flex items-baseline justify-between font-mono text-xs text-muted">
          <span>
            <span className="text-signal">{String(active + 1).padStart(2, "0")}</span> /{" "}
            {String(projects.length).padStart(2, "0")}
          </span>
          {p.year && <span>{p.year}</span>}
        </div>
        <h3 className="mt-3 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">{p.title}</h3>
        <p className="mt-4 text-lg leading-relaxed text-paper/80">{p.summary}</p>
        <ul className="mt-6 space-y-2">
          {p.highlights.map((h) => (
            <li key={h} className="flex gap-3 text-paper/75">
              <span className="mt-2.5 h-px w-4 shrink-0 bg-signal" />
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-2">
          {p.stack.map((t) => (
            <span key={t} className="rounded-full border border-phosphor/40 px-3 py-1 font-mono text-xs text-phosphor">
              {t}
            </span>
          ))}
        </div>
        <div className="mt-8 flex items-center gap-3">
          {p.links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-paper/25 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-signal hover:text-signal"
            >
              {l.label} ↗
            </a>
          ))}
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous project"
              className="grid size-11 place-items-center rounded-full border border-line transition-colors hover:border-paper"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next project"
              className="grid size-11 place-items-center rounded-full border border-line transition-colors hover:border-paper"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
