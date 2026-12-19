"use client";

import { RoundedBox, useCursor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Project } from "@/content/profile";
import { playRingSound } from "../keySound";
import { cssFont, makeCanvasTexture, PALETTE, wrapLines } from "./helpers";

const CARD_W = 1.7;
const CARD_H = 2.3;
const RADIUS = 2.3;

function useCardTexture(project: Project, index: number) {
  const tex = useMemo(() => {
    const mono = cssFont("--font-mono-code", "monospace");
    const display = cssFont("--font-display", "sans-serif");
    return makeCanvasTexture(512, 692, (ctx, w, h) => {
      ctx.fillStyle = PALETTE.ink2;
      ctx.fillRect(0, 0, w, h);
      // grid
      ctx.strokeStyle = "rgba(236,230,218,0.05)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.fillStyle = PALETTE.signal;
      ctx.fillRect(0, 0, w, 10);

      ctx.textBaseline = "top";
      ctx.fillStyle = PALETTE.signal;
      ctx.font = `700 120px ${mono}`;
      ctx.fillText(String(index + 1).padStart(2, "0"), 36, 52);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `500 26px ${mono}`;
      ctx.textAlign = "right";
      if (project.year) ctx.fillText(project.year, w - 36, 64);
      ctx.textAlign = "left";

      ctx.fillStyle = PALETTE.paper;
      ctx.font = `800 54px ${display}`;
      const lines = wrapLines(ctx, project.title, w - 72).slice(0, 3);
      lines.forEach((l, i) => ctx.fillText(l, 36, 230 + i * 60));

      // stack pills
      ctx.font = `500 22px ${mono}`;
      let x = 36,
        y = h - 120;
      for (const tag of project.stack) {
        const tw = ctx.measureText(tag).width + 28;
        if (x + tw > w - 36) {
          x = 36;
          y += 46;
        }
        if (y > h - 50) break;
        ctx.strokeStyle = "rgba(155,231,196,0.5)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, tw, 36, 18);
        ctx.stroke();
        ctx.fillStyle = PALETTE.phosphor;
        ctx.fillText(tag, x + 14, y + 7);
        x += tw + 10;
      }
    });
  }, [project, index]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

type CardProps = {
  project: Project;
  index: number;
  count: number;
  ringAngle: React.RefObject<number>;
  dragged: React.RefObject<boolean>;
  onSelect: () => void;
};

function Card({ project, index, count, ringAngle, dragged, onSelect }: CardProps) {
  const ref = useRef<THREE.Group>(null);
  const face = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const tex = useCardTexture(project, index);
  const base = (index / count) * Math.PI * 2;
  const dim = useMemo(() => new THREE.Color(), []);

  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    // angle of this card relative to the front, wrapped to [-π, π]
    const theta = Math.atan2(Math.sin(base + ringAngle.current), Math.cos(base + ringAngle.current));
    g.position.set(Math.sin(theta) * RADIUS * 1.02, 0, Math.cos(theta) * RADIUS - RADIUS);
    g.rotation.y = theta * 0.45;
    const front = 1 - Math.min(1, Math.abs(theta) / Math.PI);
    const lift = hovered && Math.abs(theta) < 0.3 ? 0.08 : 0;
    g.position.y = THREE.MathUtils.lerp(g.position.y, lift, 0.2);
    g.scale.setScalar(0.72 + front * 0.28);
    if (face.current) {
      const k = 0.25 + Math.pow(front, 2.2) * 0.75;
      face.current.color.lerp(dim.setScalar(k), 0.25);
    }
  });

  return (
    <group
      ref={ref}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        if (!dragged.current) onSelect();
      }}
    >
      <RoundedBox args={[CARD_W, CARD_H, 0.06]} radius={0.03} smoothness={2}>
        <meshStandardMaterial color={PALETTE.signal} roughness={0.4} metalness={0.2} />
      </RoundedBox>
      <mesh position-z={0.032}>
        <planeGeometry args={[CARD_W - 0.04, CARD_H - 0.04]} />
        <meshStandardMaterial ref={face} map={tex} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Ring({ projects, active, onActive }: Props) {
  const ringAngle = useRef(0);
  const target = useRef(0);
  const drag = useRef({ down: false, startX: 0, startTarget: 0 });
  const dragged = useRef(false);
  const gl = useThree((s) => s.gl);
  const n = projects.length;
  const step = (Math.PI * 2) / n;

  // When `active` changes from outside (buttons, arrows, click), rotate the short way round.
  useEffect(() => {
    if (drag.current.down) return;
    const desired = -active * step;
    const turns = Math.round((target.current - desired) / (Math.PI * 2));
    target.current = desired + turns * Math.PI * 2;
  }, [active, step]);

  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => {
      drag.current = { down: true, startX: e.clientX, startTarget: target.current };
      dragged.current = false;
    };
    const move = (e: PointerEvent) => {
      if (!drag.current.down) return;
      const dx = e.clientX - drag.current.startX;
      if (Math.abs(dx) > 6) dragged.current = true;
      target.current = drag.current.startTarget + dx * 0.008;
    };
    const up = () => {
      if (!drag.current.down) return;
      drag.current.down = false;
      if (!dragged.current) return;
      const idx = Math.round(-target.current / step);
      target.current = -idx * step;
      onActive(((idx % n) + n) % n);
      // let the click event that follows this pointerup see the drag flag, then clear it
      setTimeout(() => (dragged.current = false), 0);
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [gl, n, step, onActive]);

  const tiltGroup = useRef<THREE.Group>(null);
  // sound bookkeeping: which card is nearest the front, and whether the ring is in motion
  const detent = useRef(0);
  const moving = useRef(false);
  useFrame((state, delta) => {
    ringAngle.current = THREE.MathUtils.damp(ringAngle.current, target.current, 8, delta);

    const nearest = Math.round(-ringAngle.current / step);
    if (nearest !== detent.current) {
      detent.current = nearest;
      playRingSound("tick");
    }
    const gap = Math.abs(target.current - ringAngle.current);
    if ((drag.current.down && dragged.current) || gap > 0.05) moving.current = true;
    else if (moving.current && gap < 0.004) {
      moving.current = false;
      playRingSound("settle");
    }
    if (tiltGroup.current) {
      tiltGroup.current.rotation.x = THREE.MathUtils.lerp(tiltGroup.current.rotation.x, state.pointer.y * -0.08, 0.05);
      tiltGroup.current.rotation.y = THREE.MathUtils.lerp(tiltGroup.current.rotation.y, state.pointer.x * 0.1, 0.05);
    }
  });

  return (
    <group ref={tiltGroup}>
      {projects.map((p, i) => (
        <Card
          key={p.title + i}
          project={p}
          index={i}
          count={n}
          ringAngle={ringAngle}
          dragged={dragged}
          onSelect={() => onActive(i)}
        />
      ))}
      {/* track */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -CARD_H / 2 - 0.15, -RADIUS]} scale={[1.02, 1, 1]}>
        <ringGeometry args={[RADIUS - 0.01, RADIUS + 0.01, 128]} />
        <meshBasicMaterial color={PALETTE.signal} transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

type Props = {
  projects: Project[];
  active: number;
  onActive: (i: number) => void;
};

export default function ProjectRing(props: Props & { running: boolean }) {
  const { running, ...rest } = props;
  return (
    <Canvas
      className="drag-x"
      camera={{ position: [0, 0.6, 5.1], fov: 42 }}
      dpr={[1, 2]}
      frameloop={running ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[2, 3, 4]} intensity={1.6} />
      <Ring {...rest} />
    </Canvas>
  );
}
