"use client";

import { useRef } from "react";
import { usePointerVars } from "./three/helpers";

/** Fixed red/black backdrop: drifting glows, a faint grid, and a spotlight that trails the cursor. */
export default function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);
  usePointerVars(ref, 0.1);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="bg-blob bg-blob-a" />
      <div className="bg-blob bg-blob-b" />
      <div className="bg-grid absolute inset-0" />
      <div className="bg-grid-hot absolute inset-0" />
      <div className="bg-spot absolute inset-0" />
    </div>
  );
}
