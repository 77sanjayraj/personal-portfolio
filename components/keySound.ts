"use client";

/**
 * Mechanical-keyboard press sound, synthesised with the Web Audio API
 * (no audio files). A short band-passed noise burst gives the "click",
 * a quickly decaying low sine gives the "thock" of the key bottoming out.
 */

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

// --- mute state, remembered between visits --------------------------------
const STORAGE_KEY = "key-sound-muted";
const listeners = new Set<() => void>();
let muted: boolean | null = null;

export function isKeySoundMuted() {
  if (muted === null) {
    try {
      muted = localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}

export function setKeySoundMuted(value: boolean) {
  muted = value;
  try {
    localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    /* storage unavailable (private mode): keep it for this visit only */
  }
  listeners.forEach((l) => l());
}

/** For useSyncExternalStore. */
export function subscribeKeySoundMuted(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  // Browsers start audio suspended until a user gesture; every press is one.
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/**
 * Project ring sounds: a short ratchet "tick" each time a card passes the
 * front, and a softer, lower "settle" when the ring comes to rest.
 */
export function playRingSound(kind: "tick" | "settle" = "tick") {
  if (isKeySoundMuted()) return;
  const ac = audio();
  if (!ac || !noise) return;
  const now = ac.currentTime;
  const settle = kind === "settle";
  const vary = 0.94 + Math.random() * 0.12;

  const out = ac.createGain();
  out.gain.value = settle ? 0.35 : 0.3;
  out.connect(ac.destination);

  // detent click: very short, bright noise
  const src = ac.createBufferSource();
  src.buffer = noise;
  const band = ac.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = (settle ? 1400 : 4200) * vary;
  band.Q.value = settle ? 0.9 : 2.5;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.8, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + (settle ? 0.04 : 0.018));
  src.connect(band).connect(g).connect(out);
  src.start(now);
  src.stop(now + 0.06);

  // tonal body: a tiny pitched "tock"
  const osc = ac.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime((settle ? 320 : 900) * vary, now);
  osc.frequency.exponentialRampToValueAtTime((settle ? 180 : 600) * vary, now + 0.05);
  const og = ac.createGain();
  og.gain.setValueAtTime(0.0001, now);
  og.gain.exponentialRampToValueAtTime(settle ? 0.5 : 0.25, now + 0.003);
  og.gain.exponentialRampToValueAtTime(0.001, now + (settle ? 0.12 : 0.045));
  osc.connect(og).connect(out);
  osc.start(now);
  osc.stop(now + 0.14);
}

export function playKeySound(kind: "key" | "space" = "key") {
  if (isKeySoundMuted()) return;
  const ac = audio();
  if (!ac || !noise) return;
  const now = ac.currentTime;
  const space = kind === "space";
  const vary = 0.9 + Math.random() * 0.2; // slight per-press variation

  const out = ac.createGain();
  out.gain.value = 0.5;
  out.connect(ac.destination);

  // click: bright noise transient
  const src = ac.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = vary;
  const band = ac.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = (space ? 1800 : 3200) * vary;
  band.Q.value = 1.2;
  const clickGain = ac.createGain();
  clickGain.gain.setValueAtTime(space ? 0.5 : 0.7, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + (space ? 0.05 : 0.03));
  src.connect(band).connect(clickGain).connect(out);
  src.start(now);
  src.stop(now + 0.08);

  // thock: low body of the key hitting the plate
  const osc = ac.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime((space ? 140 : 220) * vary, now);
  osc.frequency.exponentialRampToValueAtTime((space ? 70 : 120) * vary, now + 0.06);
  const thockGain = ac.createGain();
  thockGain.gain.setValueAtTime(0.0001, now);
  thockGain.gain.exponentialRampToValueAtTime(space ? 0.6 : 0.4, now + 0.004);
  thockGain.gain.exponentialRampToValueAtTime(0.001, now + (space ? 0.14 : 0.08));
  osc.connect(thockGain).connect(out);
  osc.start(now);
  osc.stop(now + 0.16);
}
