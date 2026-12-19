"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { profile } from "@/content/profile";
import portrait from "@/public/profile-side.png";
import { useFontsReady, useInView, usePointerVars, usePrefersReducedMotion } from "./three/helpers";
import { FORMATIONS } from "./three/formations";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

/** Parallax offset driven by the --px/--py vars that usePointerVars writes on the section. */
const parallax = (x: number, y: number): CSSProperties => ({
  transform: `translate3d(calc(var(--px, 0) * ${x}px), calc(var(--py, 0) * ${y}px), 0)`,
});

const statPlacement = ["top-[24%] right-[5%]", "bottom-[22%] right-[27%]", "bottom-[22%] right-[5%]"];
const statDepth: [number, number][] = [
  [22, 16],
  [30, 20],
  [26, 14],
];

export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const pointerActive = useRef(false);
  const inView = useInView(wrap, "0px");
  const fontsReady = useFontsReady();
  const reduced = usePrefersReducedMotion();
  const [formation, setFormation] = useState(0);
  usePointerVars(section, 0.08);

  const next = () => setFormation((f) => (f + 1) % FORMATIONS.length);

  // Rebuild into a new shape every few seconds until someone takes over.
  useEffect(() => {
    if (reduced || !inView) return;
    const id = setTimeout(() => setFormation((f) => (f + 1) % FORMATIONS.length), 7000);
    return () => clearTimeout(id);
  }, [formation, reduced, inView]);

  return (
    <section ref={section} id="top" className="relative h-svh min-h-[680px] overflow-hidden">
      <div
        ref={wrap}
        className="absolute inset-0 cursor-crosshair"
        onPointerEnter={() => (pointerActive.current = true)}
        onPointerLeave={() => (pointerActive.current = false)}
        onPointerDown={() => (pointerActive.current = true)}
        onClick={next}
        aria-hidden
      >
        {fontsReady && (
          <HeroScene
            formation={formation}
            pointerActive={pointerActive}
            reducedMotion={reduced}
            initialsText={profile.initials}
            running={inView}
          />
        )}
      </div>

      {/* portrait, fading into the dark, drifting slightly against the cursor */}
      <div
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[min(54vw,820px)] lg:block"
        style={parallax(-14, -10)}
      >
        <Image
          src={portrait}
          alt={`Portrait of ${profile.name}`}
          fill
          sizes="(min-width: 1024px) 54vw, 0px"
          placeholder="blur"
          loading="eager"
          fetchPriority="high"
          className="portrait-mask object-cover object-[50%_25%]"
        />
      </div>

      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-16 sm:px-10 md:justify-center md:pb-24">
        <div className="lg:max-w-[48%]">
          <p className="font-mono text-sm text-signal sm:text-base">Hey, I&apos;m</p>
          <h1 className="mt-3 text-[clamp(3.2rem,9vw,6.5rem)] leading-[0.85] font-extrabold tracking-[-0.04em]">
            {profile.name.split(" ").map((part, i) => (
              <span key={i} className="block">
                {part.replace(/\.$/, "")}
                {part.endsWith(".") && <span className="text-signal">.</span>}
              </span>
            ))}
          </h1>
          <p className="mt-5 font-mono text-xs tracking-widest text-phosphor uppercase sm:text-sm">{profile.role}</p>
          <p className="mt-4 max-w-md text-xl leading-snug text-paper/90 sm:text-2xl">{profile.headline}</p>
          <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
            <a
              href="#projects"
              className="rounded-full bg-signal px-6 py-3 font-semibold text-ink shadow-[0_0_30px_-6px] shadow-signal transition-transform hover:-translate-y-0.5"
            >
              See my work
            </a>
            <a
              href={profile.links.resume}
              className="glass rounded-full px-6 py-3 font-semibold transition-colors hover:border-paper"
            >
              Résumé ↓
            </a>
          </div>
        </div>
      </div>

      {/* glass stat cards around the portrait */}
      {profile.stats.map((s, i) => (
        <div
          key={s.label}
          className={`glass pointer-events-none absolute z-10 hidden rounded-2xl px-5 py-4 lg:block ${statPlacement[i] ?? ""}`}
          style={parallax(...(statDepth[i] ?? [20, 14]))}
        >
          <p className="font-mono text-[10px] tracking-widest text-paper/70 uppercase">{s.label}</p>
          <p className="mt-1 text-3xl font-bold">{s.value}</p>
        </div>
      ))}

      {/* numbered focus strip */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden md:block">
        <ol className="mx-auto grid max-w-7xl grid-cols-4 border-t border-line/70 px-6 sm:px-10">
          {profile.focus.map((f, i) => (
            <li key={f} className={`flex items-baseline gap-3 py-5 ${i ? "border-l border-line/70 pl-6" : ""}`}>
              <span className="font-mono text-sm text-signal">#{String(i + 1).padStart(2, "0")}</span>
              <span className="text-sm font-semibold text-paper/85 lg:text-base">{f}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="pointer-events-none absolute top-20 right-6 z-10 text-right font-mono text-[11px] leading-relaxed text-muted sm:right-10">
        <div>
          formation <span className="text-paper">{String(formation + 1).padStart(2, "0")}</span>/
          {String(FORMATIONS.length).padStart(2, "0")} · <span className="text-signal">{FORMATIONS[formation]}</span>
        </div>
        <div className="hidden sm:block">move through it · click to rebuild</div>
        <div className="sm:hidden">tap to rebuild</div>
      </div>
    </section>
  );
}
