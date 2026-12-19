"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import photo from "@/public/profile.png";
import { useFontsReady, useInView, usePrefersReducedMotion } from "./three/helpers";
import { FORMATIONS } from "./three/formations";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

export default function Hero() {
  const wrap = useRef<HTMLDivElement>(null);
  const pointerActive = useRef(false);
  const inView = useInView(wrap, "0px");
  const fontsReady = useFontsReady();
  const reduced = usePrefersReducedMotion();
  const [formation, setFormation] = useState(0);

  const next = () => setFormation((f) => (f + 1) % FORMATIONS.length);

  // Rebuild into a new shape every few seconds until someone takes over.
  useEffect(() => {
    if (reduced || !inView) return;
    const id = setTimeout(() => setFormation((f) => (f + 1) % FORMATIONS.length), 7000);
    return () => clearTimeout(id);
  }, [formation, reduced, inView]);

  return (
    <section id="top" className="relative h-svh min-h-[640px] overflow-hidden">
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

      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-16 sm:px-10 md:justify-center md:pb-0">
        <div className="relative mb-6 w-fit">
          <Image
            src={photo}
            alt={`Portrait of ${profile.name}`}
            placeholder="blur"
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 640px) 112px, 88px"
            className="size-22 rounded-full border-2 border-signal object-cover object-top shadow-[0_0_40px_-8px] shadow-signal/50 sm:size-28"
          />
          <span className="live-dot absolute right-1.5 bottom-1.5 size-3.5 rounded-full border-2 border-ink bg-phosphor sm:right-2 sm:bottom-2" />
        </div>
        <p className="font-mono text-xs text-muted sm:text-sm">
          <span className="text-phosphor">~/{profile.name.split(" ")[0].toLowerCase()}</span> $ git commit -m
          &quot;first commit&quot;<span className="caret text-signal">▍</span>
        </p>
        <h1 className="mt-5 text-[clamp(3.2rem,11vw,9.5rem)] leading-[0.85] font-extrabold tracking-[-0.04em]">
          {profile.name.split(" ").map((part, i) => (
            <span key={i} className="block">
              {part}
              {i === profile.name.split(" ").length - 1 && <span className="text-signal">.</span>}
            </span>
          ))}
        </h1>
        <p className="mt-6 max-w-md text-xl leading-snug text-paper/90 sm:text-2xl">{profile.headline}</p>
        <p className="mt-3 max-w-md text-paper/60">{profile.intro}</p>
        <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
          <a
            href="#projects"
            className="rounded-full bg-signal px-6 py-3 font-semibold text-ink transition-transform hover:-translate-y-0.5"
          >
            See my work
          </a>
          <a
            href={profile.links.resume}
            className="rounded-full border border-paper/25 px-6 py-3 font-semibold transition-colors hover:border-paper"
          >
            Résumé ↓
          </a>
        </div>
      </div>

      <div className="pointer-events-none absolute right-6 bottom-6 z-10 text-right font-mono text-[11px] leading-relaxed text-muted sm:right-10">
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
