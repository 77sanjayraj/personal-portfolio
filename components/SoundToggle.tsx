"use client";

import { useSyncExternalStore } from "react";
import { isKeySoundMuted, setKeySoundMuted, subscribeKeySoundMuted } from "./keySound";

/** One shared mute setting for every interaction sound on the page. */
export default function SoundToggle({ className = "" }: { className?: string }) {
  const muted = useSyncExternalStore(subscribeKeySoundMuted, isKeySoundMuted, () => false);
  return (
    <button
      type="button"
      onClick={() => setKeySoundMuted(!muted)}
      aria-pressed={!muted}
      aria-label={muted ? "Turn sounds on" : "Turn sounds off"}
      title={muted ? "Sound off" : "Sound on"}
      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
        muted
          ? "border-line text-muted hover:border-paper/40 hover:text-paper"
          : "border-signal/50 text-signal hover:border-signal"
      } ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
        {muted ? (
          <path d="M17 9l5 6M22 9l-5 6" strokeLinecap="round" />
        ) : (
          <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
        )}
      </svg>
      {muted ? "sound off" : "sound on"}
    </button>
  );
}
