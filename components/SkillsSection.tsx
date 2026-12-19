"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { playKeySound } from "./keySound";
import SoundToggle from "./SoundToggle";
import { useFontsReady, useInView } from "./three/helpers";

const SkillsKeyboard = dynamic(() => import("./three/SkillsKeyboard"), { ssr: false });

const skills = profile.skills;

export default function SkillsSection() {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap);
  const fontsReady = useFontsReady();
  const [selected, setSelected] = useState(4); // start on Machine Learning
  const [pressTick, setPressTick] = useState(0);
  const [spaceTick, setSpaceTick] = useState(0);

  const press = useCallback((i: number) => {
    playKeySound("key");
    setSelected(i);
    setPressTick((t) => t + 1);
  }, []);

  const space = useCallback(() => {
    playKeySound("space");
    setSpaceTick((t) => t + 1);
    setTimeout(() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }), 180);
  }, []);

  // Physical keyboard drives the 3D one, only while the board is on screen.
  useEffect(() => {
    if (!inView) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === " " && t && /^(BUTTON|A)$/.test(t.tagName)) return;
      if (e.key === " ") {
        e.preventDefault();
        space();
        return;
      }
      const i = skills.findIndex((s) => s.key.toLowerCase() === e.key.toLowerCase());
      if (i >= 0) press(i);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView, press, space]);

  const s = skills[selected];

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="order-2 lg:order-1">
        <div aria-live="polite" className="rounded-2xl border border-line bg-ink-2/80 p-7 backdrop-blur">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-widest text-muted uppercase">{s.group}</p>
              <h3 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">{s.name}</h3>
            </div>
            <kbd className="grid size-14 shrink-0 place-items-center rounded-lg border-b-4 border-signal/60 bg-signal font-mono text-2xl font-bold text-ink">
              {s.key}
            </kbd>
          </div>
          <p className="mt-5 text-lg leading-relaxed text-paper/80">{s.note}</p>
        </div>

        <ul className="mt-6 flex flex-wrap gap-2" aria-label="All skills">
          {skills.map((sk, i) => (
            <li key={sk.name}>
              <button
                type="button"
                onClick={() => press(i)}
                aria-pressed={i === selected}
                className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
                  i === selected
                    ? "border-signal bg-signal/10 text-signal"
                    : "border-line text-paper/70 hover:border-paper/40 hover:text-paper"
                }`}
              >
                <span className="mr-1.5 text-muted">{sk.key}</span>
                {sk.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div ref={wrap} className="relative order-1 aspect-[4/3] w-full lg:order-2">
        {fontsReady && (
          <SkillsKeyboard
            skills={skills}
            selected={selected}
            pressTick={pressTick}
            spaceTick={spaceTick}
            onSelect={press}
            onSpace={space}
            running={inView}
          />
        )}
        <SoundToggle className="absolute top-2 right-2" />
        <p className="pointer-events-none absolute -bottom-2 left-0 w-full text-center font-mono text-[11px] text-muted">
          <span className="hidden sm:inline">press a key — on screen or on your keyboard</span>
          <span className="sm:hidden">tap a key</span>
        </p>
      </div>
    </div>
  );
}
