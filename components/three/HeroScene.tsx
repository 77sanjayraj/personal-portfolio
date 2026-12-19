"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { cssFont, PALETTE } from "./helpers";

const COUNT = 720;

function sphere(n: number) {
  const out = new Float32Array(n * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    const R = 1.75;
    out.set([Math.cos(t) * r * R, y * R, Math.sin(t) * r * R], i * 3);
  }
  return out;
}

function helix(n: number) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const k = i % 5; // 0,1 = strands; 2..4 = rungs
    const u = i / n;
    const a = u * Math.PI * 7;
    const y = (u - 0.5) * 4.2;
    const R = 0.9;
    if (k < 2) {
      const phase = k * Math.PI;
      out.set([Math.cos(a + phase) * R, y, Math.sin(a + phase) * R], i * 3);
    } else {
      const s = (k - 2) / 2 - 0.5; // -0.5..0.5 across the rung
      out.set([Math.cos(a) * R * s * 2, y, Math.sin(a) * R * s * 2], i * 3);
    }
  }
  return out;
}

function knot(n: number) {
  // (2,3) torus knot with a little thickness
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const p = 2,
      q = 3;
    const r = 1.1 + 0.45 * Math.cos(q * t);
    const j = ((i * 7919) % 100) / 100 - 0.5;
    out.set(
      [r * Math.cos(p * t) + j * 0.12, 0.45 * Math.sin(q * t) * 2 + j * 0.12, r * Math.sin(p * t)],
      i * 3,
    );
  }
  return out;
}

function initials(n: number, text: string) {
  const W = 520,
    H = 220;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 190px ${cssFont("--font-display", "sans-serif")}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "18px";
  ctx.fillText(text, W / 2, H / 2 + 10);
  const data = ctx.getImageData(0, 0, W, H).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < H; y += 3)
    for (let x = 0; x < W; x += 3) if (data[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const [x, y] = pts.length ? pts[Math.floor((i / n) * pts.length)] : [W / 2, H / 2];
    const depth = ((i * 31) % 2) - 0.5; // two thin layers for a little volume
    out.set([(x / W - 0.5) * 5.4, -(y / H - 0.5) * 2.3, depth * 0.1], i * 3);
  }
  return out;
}

type Props = {
  formation: number;
  pointerActive: RefObject<boolean>;
  reducedMotion: boolean;
  initialsText: string;
};

function Swarm({ formation, pointerActive, reducedMotion, initialsText }: Props) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const { camera, size } = useThree();

  const targets = useMemo(
    () => [sphere(COUNT), helix(COUNT), knot(COUNT), initials(COUNT, initialsText)],
    [initialsText],
  );

  // Simulation state lives in one ref so it can be mutated every frame.
  const sizeRef = useRef(1);
  const sim = useRef<{ pos: Float32Array; vel: Float32Array; seed: Float32Array } | null>(null);

  const scratch = useMemo(
    () => ({
      dummy: new THREE.Object3D(),
      ray: new THREE.Ray(),
      inv: new THREE.Matrix4(),
      ndc: new THREE.Vector2(),
      plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
      hit: new THREE.Vector3(),
      raycaster: new THREE.Raycaster(),
    }),
    [],
  );

  const colors = useMemo(() => {
    const paper = new THREE.Color(PALETTE.paper);
    const signal = new THREE.Color(PALETTE.signal);
    const phos = new THREE.Color(PALETTE.phosphor);
    return Array.from({ length: COUNT }, (_, i) => {
      const r = (i * 2654435761) % 100;
      return r < 34 ? signal : r < 44 ? phos : paper;
    });
  }, []);

  useFrame((state, delta) => {
    const m = mesh.current;
    const g = group.current;
    if (!m || !g) return;
    const { dummy, ray, inv, plane, hit, raycaster } = scratch;

    if (!sim.current) {
      // Start as a loose cloud so the first formation assembles on load.
      const pos = new Float32Array(COUNT * 3);
      const seed = new Float32Array(COUNT);
      for (let i = 0; i < COUNT; i++) {
        pos.set([(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6], i * 3);
        seed[i] = Math.random();
        m.setColorAt(i, colors[i]);
      }
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      sim.current = { pos, vel: new Float32Array(COUNT * 3), seed };
    }
    const { pos, vel, seed } = sim.current;

    const dt = Math.min(delta, 1 / 30);
    const t = state.clock.elapsedTime;

    // Layout: on desktop the swarm floats between the text and the portrait
    // (which covers the right edge); on tablets it sits right; on phones above the text.
    const aspect = size.width / size.height;
    const wide = aspect > 1.15;
    const desktop = wide && size.width >= 1024;
    // Half the visible width at z=0 (camera z 6.5, fov 45). On desktop, centre the
    // swarm in the gap between text and portrait (47–53% across), radius 10–12% of the width.
    const halfW = 6.5 * Math.tan(THREE.MathUtils.degToRad(22.5)) * aspect;
    // On narrower laptops the text column is relatively wider, so shift right and shrink.
    const k = THREE.MathUtils.clamp((size.width - 1024) / 416, 0, 1);
    const scale = desktop ? Math.min(0.6, ((0.2 + 0.04 * k) * halfW) / 1.75) : wide ? 1 : Math.min(1, aspect * 1.05);
    const x = desktop ? (0.53 - 0.06 * k - 0.5) * 2 * halfW : wide ? 1.9 : 0;
    g.position.lerp(new THREE.Vector3(x, desktop ? 0.15 : wide ? 0 : 1.15, 0), 0.1);
    g.scale.setScalar(scale);
    const spin = reducedMotion ? 0 : dt * 0.12;
    g.rotation.y += spin;
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, state.pointer.y * 0.25, 0.04);
    g.updateMatrixWorld();

    // Cursor ray in the swarm's local space: particles are pushed away from it.
    raycaster.setFromCamera(state.pointer, camera);
    const active = pointerActive.current;
    if (light.current) {
      raycaster.ray.intersectPlane(plane, hit);
      if (hit) light.current.position.set(hit.x, hit.y, 1.5);
      light.current.intensity = THREE.MathUtils.lerp(light.current.intensity, active ? 18 : 0, 0.08);
    }
    inv.copy(g.matrixWorld).invert();
    ray.copy(raycaster.ray).applyMatrix4(inv);
    const ox = ray.origin.x,
      oy = ray.origin.y,
      oz = ray.origin.z;
    const dx = ray.direction.x,
      dy = ray.direction.y,
      dz = ray.direction.z;

    const target = targets[formation];
    // smaller cubes for the lettering so the strokes stay legible
    sizeRef.current = THREE.MathUtils.lerp(sizeRef.current, formation === 3 ? 0.5 : 1, 0.05);
    const sizeK = sizeRef.current;
    const stiffness = 14;
    const damping = Math.exp(-4.5 * dt);
    const radius = 0.85 / scale;

    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      let px = pos[ix],
        py = pos[ix + 1],
        pz = pos[ix + 2];

      // spring toward formation
      let ax = (target[ix] - px) * stiffness;
      let ay = (target[ix + 1] - py) * stiffness;
      let az = (target[ix + 2] - pz) * stiffness;

      if (active) {
        const vx = px - ox,
          vy = py - oy,
          vz = pz - oz;
        const proj = vx * dx + vy * dy + vz * dz;
        const cx = vx - dx * proj,
          cy = vy - dy * proj,
          cz = vz - dz * proj;
        const d = Math.sqrt(cx * cx + cy * cy + cz * cz) + 1e-4;
        if (d < radius) {
          const f = ((radius - d) / radius) * 160;
          ax += (cx / d) * f;
          ay += (cy / d) * f;
          az += (cz / d) * f;
        }
      }

      vel[ix] = (vel[ix] + ax * dt) * damping;
      vel[ix + 1] = (vel[ix + 1] + ay * dt) * damping;
      vel[ix + 2] = (vel[ix + 2] + az * dt) * damping;
      px += vel[ix] * dt;
      py += vel[ix + 1] * dt;
      pz += vel[ix + 2] * dt;
      pos[ix] = px;
      pos[ix + 1] = py;
      pos[ix + 2] = pz;

      const speed = Math.abs(vel[ix]) + Math.abs(vel[ix + 1]) + Math.abs(vel[ix + 2]);
      const s = seed[i];
      dummy.position.set(px, py, pz);
      dummy.rotation.set(t * (0.3 + s) + speed, t * (0.2 + s * 0.5), s * 6);
      dummy.scale.setScalar((0.55 + s * 0.6) * sizeK + Math.min(speed * 0.08, 0.8));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <pointLight ref={light} color={PALETTE.signal} intensity={0} distance={5} decay={1.5} />
      <group ref={group}>
        <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]} frustumCulled={false}>
          <boxGeometry args={[0.07, 0.07, 0.07]} />
          <meshStandardMaterial roughness={0.35} metalness={0.15} />
        </instancedMesh>
      </group>
    </>
  );
}

export default function HeroScene(props: Props & { running: boolean }) {
  const { running, ...rest } = props;
  return (
    <Canvas
      camera={{ position: [0, 0, 6.5], fov: 45 }}
      dpr={[1, 2]}
      frameloop={running ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <directionalLight position={[-4, -2, -3]} intensity={0.6} color={PALETTE.phosphor} />
      <Swarm {...rest} />
    </Canvas>
  );
}
