"use client";

import { useEffect, useRef } from "react";

const FRAME_COUNT = 97;
const src = (i: number) => `/sequence/f${String(i + 1).padStart(3, "0")}.webp`;

/**
 * Scroll-scrubbed image sequence: a tall section with a sticky, full-screen
 * canvas. Scroll position picks a (fractional) frame; the drawn frame eases
 * toward it and neighbouring frames are cross-faded, so playback stays smooth
 * even when the wheel moves in coarse steps.
 */
export default function ScrollSequence() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = section.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames: HTMLImageElement[] = [];
    let current = 0; // frame currently drawn (fractional)
    let target = 0; // frame the scroll position asks for
    let raf = 0;
    let visible = false;
    let lastDrawn = -1;

    const ready = (img?: HTMLImageElement) => !!img && img.complete && img.naturalWidth > 0;

    // nearest loaded frame, so a slow network shows something rather than nothing
    const nearest = (i: number) => {
      for (let d = 0; d < FRAME_COUNT; d++) {
        if (ready(frames[i - d])) return frames[i - d];
        if (ready(frames[i + d])) return frames[i + d];
      }
      return undefined;
    };

    const drawCover = (img: HTMLImageElement, alpha: number) => {
      const { width: cw, height: ch } = cv;
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * s;
      const h = img.naturalHeight * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const draw = (force = false) => {
      const key = Math.round(current * 100);
      if (!force && key === lastDrawn) return;
      lastDrawn = key;
      const i = Math.floor(current);
      const t = current - i;
      const a = nearest(i);
      if (!a) return;
      drawCover(a, 1);
      const b = frames[i + 1];
      if (t > 0.01 && ready(b)) drawCover(b, t);
      ctx.globalAlpha = 1;
    };

    const measure = () => {
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      target = p * (FRAME_COUNT - 1);
    };

    const tick = () => {
      const diff = target - current;
      current = reduce || Math.abs(diff) < 0.005 ? target : current + diff * 0.14;
      draw();
      raf = visible && current !== target ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      measure();
      current = target;
      draw(true);
    };

    const onScroll = () => {
      measure();
      kick();
    };

    // load every frame; first one first so something shows immediately
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = "async";
      img.src = src(i);
      img.onload = () => {
        if (Math.abs(i - current) < 1.5 || i === 0) draw(true);
      };
      frames.push(img);
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) onScroll();
    });
    io.observe(el);

    resize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
      frames.forEach((f) => (f.onload = null));
    };
  }, []);

  return (
    <section ref={section} aria-hidden className="relative h-[320vh]">
      <canvas ref={canvas} className="sequence-mask sticky top-0 block h-svh w-full" />
    </section>
  );
}
