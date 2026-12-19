"use client";

import { RoundedBox, useCursor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Skill } from "@/content/profile";
import { cssFont, fitFont, makeCanvasTexture, PALETTE } from "./helpers";

const UNIT = 1.12;
const CAP_H = 0.42;

const capColor: Record<Skill["group"], { bg: string; fg: string; sub: string }> = {
  "AI / ML": { bg: PALETTE.paper, fg: PALETTE.ink, sub: "#6d6a64" },
  GenAI: { bg: PALETTE.signal, fg: PALETTE.ink, sub: "#7a2d0c" },
  Language: { bg: "#2b2e36", fg: PALETTE.paper, sub: PALETTE.muted },
  Framework: { bg: "#2b2e36", fg: PALETTE.paper, sub: PALETTE.muted },
  Tooling: { bg: "#2b2e36", fg: PALETTE.phosphor, sub: PALETTE.muted },
  Web: { bg: "#2b2e36", fg: PALETTE.phosphor, sub: PALETTE.muted },
};

function useKeyTexture(skill: Skill) {
  const tex = useMemo(() => {
    const c = capColor[skill.group];
    const mono = cssFont("--font-mono-code", "monospace");
    return makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = c.bg;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = c.sub;
      ctx.font = `700 36px ${mono}`;
      ctx.textBaseline = "top";
      ctx.fillText(skill.key, 22, 18);
      ctx.fillStyle = c.fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      fitFont(ctx, skill.name, mono, 800, 226, 64);
      ctx.fillText(skill.name, w / 2, h / 2 + 22);
    });
  }, [skill]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

type CapProps = {
  skill: Skill;
  position: [number, number, number];
  selected: boolean;
  pressedAt: React.RefObject<number[]>;
  index: number;
  onPress: () => void;
};

function Keycap({ skill, position, selected, pressedAt, index, onPress }: CapProps) {
  const ref = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const tex = useKeyTexture(skill);
  const base = capColor[skill.group].bg;

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const since = state.clock.elapsedTime - (pressedAt.current[index] ?? -10);
    // quick dip then spring back up
    const dip = since < 0.09 ? 0.2 : Math.max(0, 0.2 * Math.exp(-(since - 0.09) * 14) * Math.cos((since - 0.09) * 18));
    const targetY = position[1] - dip - (selected ? 0.06 : 0) + (hovered && !selected ? 0.06 : 0);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, since < 0.09 ? 0.6 : 0.25);
    if (mat.current) {
      const glow = selected ? 0.35 + Math.sin(state.clock.elapsedTime * 3) * 0.05 : 0;
      mat.current.emissiveIntensity = THREE.MathUtils.lerp(mat.current.emissiveIntensity, glow, 0.1);
    }
  });

  return (
    <group
      ref={ref}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onPress();
      }}
    >
      <RoundedBox args={[1, CAP_H, 1]} radius={0.1} smoothness={4} castShadow>
        <meshStandardMaterial
          ref={mat}
          color={base}
          roughness={0.55}
          emissive={PALETTE.signal}
          emissiveIntensity={0}
        />
      </RoundedBox>
      <mesh rotation-x={-Math.PI / 2} position-y={CAP_H / 2 + 0.002}>
        <planeGeometry args={[0.82, 0.82]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
    </group>
  );
}

function SpaceBar({
  position,
  width,
  pressedAt,
  onPress,
}: {
  position: [number, number, number];
  width: number;
  pressedAt: React.RefObject<number>;
  onPress: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const tex = useMemo(() => {
    const mono = cssFont("--font-mono-code", "monospace");
    return makeCanvasTexture(1024, 256, (ctx, w, h) => {
      ctx.fillStyle = PALETTE.paper;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#6d6a64";
      ctx.font = `600 34px ${mono}`;
      ctx.textBaseline = "top";
      ctx.fillText("SPACE", 32, 28);
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 64px ${mono}`;
      ctx.fillText("say hello →", w / 2, h / 2 + 20);
    });
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const since = state.clock.elapsedTime - pressedAt.current;
    const dip = since < 0.1 ? 0.2 : 0;
    g.position.y = THREE.MathUtils.lerp(
      g.position.y,
      position[1] - dip + (hovered ? 0.05 : 0),
      since < 0.1 ? 0.6 : 0.2,
    );
  });

  return (
    <group
      ref={ref}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onPress();
      }}
    >
      <RoundedBox args={[width, CAP_H, 1]} radius={0.1} smoothness={4}>
        <meshStandardMaterial color={PALETTE.paper} roughness={0.55} />
      </RoundedBox>
      <mesh rotation-x={-Math.PI / 2} position-y={CAP_H / 2 + 0.002}>
        <planeGeometry args={[width - 0.18, 0.82]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Pulls the camera back on portrait screens so the whole board fits. */
function FitCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    const k = aspect < 1.25 ? Math.min(1.9, 1.25 / aspect) : 1;
    camera.position.set(0, 6.3 * k, 3.7 * k);
    camera.lookAt(0, -0.2, 0.35);
  }, [camera, size]);
  return null;
}

function Board(props: Props) {
  const { skills, selected, pressTick, spaceTick, onSelect, onSpace } = props;
  const tilt = useRef<THREE.Group>(null);
  const glow = useRef<THREE.PointLight>(null);
  const pressedAt = useRef<number[]>([]);
  const spacePressedAt = useRef(-10);
  const clock = useThree((s) => s.clock);

  useEffect(() => {
    if (selected >= 0 && pressTick > 0) pressedAt.current[selected] = clock.elapsedTime;
  }, [selected, pressTick, clock]);
  useEffect(() => {
    if (spaceTick > 0) spacePressedAt.current = clock.elapsedTime;
  }, [spaceTick, clock]);

  const layout = useMemo(() => {
    const perRow = 4;
    const rowOffset = [0, 0.28, 0.56];
    const positions: [number, number, number][] = skills.map((_, i) => {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      return [col * UNIT + (rowOffset[row] ?? 0), 0, row * UNIT];
    });
    const rows = Math.ceil(skills.length / perRow);
    const minX = -0.5;
    const maxX = (perRow - 1) * UNIT + rowOffset[Math.min(rows - 1, 2)] + 0.5;
    const cx = (minX + maxX) / 2;
    const cz = (rows * UNIT) / 2 - 0.5 * UNIT + UNIT / 2;
    const centered = positions.map(([x, y, z]) => [x - cx, y, z - cz] as [number, number, number]);
    const space: [number, number, number] = [0.25, 0, rows * UNIT - cz];
    return { centered, space, width: maxX - minX + 0.6, depth: (rows + 1) * UNIT + 0.5 };
  }, [skills]);

  useFrame((state) => {
    if (tilt.current) {
      tilt.current.rotation.x = THREE.MathUtils.lerp(tilt.current.rotation.x, -state.pointer.y * 0.08, 0.05);
      tilt.current.rotation.z = THREE.MathUtils.lerp(tilt.current.rotation.z, -state.pointer.x * 0.06, 0.05);
    }
    if (glow.current && selected >= 0) {
      const [x, , z] = layout.centered[selected];
      glow.current.position.x = THREE.MathUtils.lerp(glow.current.position.x, x, 0.15);
      glow.current.position.z = THREE.MathUtils.lerp(glow.current.position.z, z, 0.15);
    }
  });

  return (
    <group ref={tilt}>
      <pointLight ref={glow} color={PALETTE.signal} intensity={6} distance={2.6} position={[0, 0.9, 0]} />
      {/* case */}
      <RoundedBox args={[layout.width, 0.4, layout.depth]} radius={0.18} smoothness={4} position={[0, -0.32, 0]}>
        <meshStandardMaterial color={PALETTE.ink2} roughness={0.4} metalness={0.4} />
      </RoundedBox>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.11, 0]}>
        <planeGeometry args={[layout.width - 0.3, layout.depth - 0.3]} />
        <meshStandardMaterial color="#08090b" roughness={0.9} />
      </mesh>
      {skills.map((s, i) => (
        <Keycap
          key={s.name}
          skill={s}
          index={i}
          position={layout.centered[i]}
          selected={i === selected}
          pressedAt={pressedAt}
          onPress={() => onSelect(i)}
        />
      ))}
      <SpaceBar position={layout.space} width={3.6} pressedAt={spacePressedAt} onPress={onSpace} />
    </group>
  );
}

type Props = {
  skills: Skill[];
  selected: number;
  pressTick: number;
  spaceTick: number;
  onSelect: (i: number) => void;
  onSpace: () => void;
};

export default function SkillsKeyboard(props: Props & { running: boolean }) {
  const { running, ...rest } = props;
  return (
    <Canvas
      camera={{ position: [0, 6.3, 3.7], fov: 42 }}
      dpr={[1, 2]}
      frameloop={running ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
    >
      <FitCamera />
      <ambientLight intensity={0.7} />
      <directionalLight position={[-3, 6, 4]} intensity={2.4} />
      <directionalLight position={[4, 2, -3]} intensity={0.5} color={PALETTE.phosphor} />
      <Board {...rest} />
    </Canvas>
  );
}
