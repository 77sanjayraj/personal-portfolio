"use client";

import { useEffect, useState, type RefObject } from "react";
import * as THREE from "three";

/** True while the element is (nearly) on screen. Used to pause WebGL scenes. */
export function useInView(ref: RefObject<Element | null>, rootMargin = "100px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Resolves once web fonts are loaded, so canvas-drawn labels use the right typeface. */
export function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}

/** Reads a CSS custom property holding a next/font family name. */
export function cssFont(varName: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

export function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Largest font size (px) at which `text` fits in `maxWidth`. */
export function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  family: string,
  weight: number,
  maxWidth: number,
  maxSize: number,
) {
  let size = maxSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 8) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

export function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export const PALETTE = {
  ink: "#070405",
  ink2: "#130a0c",
  line: "#2c1a1d",
  paper: "#f5edeb",
  muted: "#a08e8f",
  signal: "#ff2a3d",
  phosphor: "#ff8f7e",
};

/**
 * Writes the (smoothed) pointer position onto `ref` as CSS custom properties:
 * --mx / --my in px relative to the element, --px / --py normalised to -1…1
 * across the viewport. Vars live on the element, not :root, so only its
 * subtree restyles each frame.
 */
export function usePointerVars(ref: RefObject<HTMLElement | null>, ease = 0.12) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tx = window.innerWidth * 0.7,
      ty = window.innerHeight * 0.4;
    let x = tx,
      y = ty,
      raf = 0;

    const write = () => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${(x - r.left).toFixed(1)}px`);
      el.style.setProperty("--my", `${(y - r.top).toFixed(1)}px`);
      el.style.setProperty("--px", ((x / window.innerWidth) * 2 - 1).toFixed(3));
      el.style.setProperty("--py", ((y / window.innerHeight) * 2 - 1).toFixed(3));
    };
    const tick = () => {
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      write();
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (reduce) {
        x = tx;
        y = ty;
        write();
      } else if (!raf) raf = requestAnimationFrame(tick);
    };

    write();
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [ref, ease]);
}
