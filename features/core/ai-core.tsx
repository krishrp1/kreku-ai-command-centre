"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ACCENTS } from "@/lib/constants";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useMotionSafe } from "@/hooks/use-motion-safe";
import { useAssistantStore } from "@/store/assistant-store";
import { useSystemStore } from "@/store/system-store";

const SILVER = new THREE.Color("#dfe3e7");
const PAPER = new THREE.Color("#f2f2f2");
const GLASS = new THREE.Color("#a7b0b8");

/**
 * The KREKU Core: a softly deforming liquid-glass sphere. It refracts the
 * light inside it, leans toward the cursor, and moves a little faster while
 * the assistant is thinking. `lite` swaps refraction for a cheaper polished
 * surface on phones.
 */
function GlassSphere({ lite }: { lite: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const status = useAssistantStore((s) => s.status);
  const busy = status === "thinking" || status === "responding";

  useFrame(({ clock, pointer }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    mesh.scale.setScalar(1 + Math.sin(t * 0.9) * 0.018);
    mesh.rotation.y = t * 0.08;
    mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, pointer.y * 0.25, 0.04);
    mesh.rotation.z = THREE.MathUtils.lerp(mesh.rotation.z, -pointer.x * 0.25, 0.04);
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.05, lite ? 32 : 64]} />
      <MeshDistortMaterial
        color={lite ? SILVER : GLASS}
        roughness={lite ? 0.18 : 0.04}
        metalness={lite ? 0.55 : 0}
        transmission={lite ? 0 : 1}
        thickness={0.9}
        ior={1.28}
        clearcoat={1}
        clearcoatRoughness={0.06}
        envMapIntensity={1.7}
        attenuationColor="#eef1f3"
        attenuationDistance={3}
        transparent={lite}
        opacity={lite ? 0.92 : 1}
        distort={busy ? 0.3 : 0.2}
        speed={busy ? 2.2 : 1.1}
      />
    </mesh>
  );
}

/** A small light inside the glass: silver at rest, the accent while the assistant works. */
function InnerLight({ accent }: { accent: THREE.Color }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  const status = useAssistantStore((s) => s.status);
  const busy = status === "thinking" || status === "responding";

  useFrame(({ clock }, delta) => {
    const mesh = meshRef.current;
    const material = materialRef.current;
    if (!mesh || !material) return;
    mesh.scale.setScalar(0.34 + Math.sin(clock.elapsedTime * (busy ? 3 : 1.4)) * 0.025);
    material.color.lerp(busy ? accent : PAPER, Math.min(1, delta * 3));
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshBasicMaterial ref={materialRef} color={PAPER} transparent opacity={0.5} />
    </mesh>
  );
}

/** A soft silver halo behind the sphere; the glass bends it, which is what makes it read as glass. */
function Halo() {
  const texture = useMemo(() => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,0.22)");
    g.addColorStop(0.4, "rgba(214,219,224,0.07)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[0.35, 0.3, -1.6]}>
      <planeGeometry args={[4.2, 4.2]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  );
}

/** Three fine orbital paths, slowly counter-rotating. */
function OrbitRings() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    const t = clock.elapsedTime;
    group.children.forEach((ring, index) => {
      ring.rotation.z = t * 0.06 * (index % 2 === 0 ? 1 : -1);
    });
  });
  const rings = useMemo(
    () => [
      { radius: 1.65, tilt: [Math.PI / 2.2, 0.2, 0] as const, opacity: 0.32 },
      { radius: 2.05, tilt: [Math.PI / 1.8, -0.4, 0.3] as const, opacity: 0.18 },
      { radius: 2.45, tilt: [Math.PI / 2.6, 0.6, -0.2] as const, opacity: 0.1 },
    ],
    [],
  );
  return (
    <group ref={groupRef}>
      {rings.map((ring) => (
        <mesh key={ring.radius} rotation={ring.tilt}>
          <torusGeometry args={[ring.radius, 0.0045, 6, 192]} />
          <meshBasicMaterial color={PAPER} transparent opacity={ring.opacity} />
        </mesh>
      ))}
    </group>
  );
}

/** Small beads travelling on the outer orbits. */
function Satellites() {
  const groupRef = useRef<THREE.Group>(null);
  const satellites = useMemo(
    () =>
      Array.from({ length: 4 }, (_, i) => ({
        angle: (i / 4) * Math.PI * 2,
        radius: 2.05 + (i % 2) * 0.4,
        speed: 0.16 + i * 0.05,
        y: (i - 1.5) * 0.14,
      })),
    [],
  );
  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    const t = clock.elapsedTime;
    group.children.forEach((child, i) => {
      const s = satellites[i];
      child.position.set(
        Math.cos(s.angle + t * s.speed) * s.radius,
        s.y + Math.sin(t * 0.6 + i) * 0.08,
        Math.sin(s.angle + t * s.speed) * s.radius,
      );
    });
  });
  return (
    <group ref={groupRef}>
      {satellites.map((s) => (
        <mesh key={s.angle}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshBasicMaterial color={PAPER} />
        </mesh>
      ))}
    </group>
  );
}

/** Camera drifts slightly with the pointer for a parallax feel. */
function CameraRig() {
  useFrame(({ camera, pointer }) => {
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.4, 0.035);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.28, 0.035);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/** Studio lighting baked into an environment map, so the glass has soft silver reflections without fetching an HDR file. */
function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={2.4} position={[-3, 3, 2]} scale={[4, 2, 1]} color="#ffffff" />
      <Lightformer form="rect" intensity={0.9} position={[4, -1, 1]} scale={[2, 4, 1]} color="#cfd6dc" />
      <Lightformer form="ring" intensity={1.4} position={[0, 0, -4]} scale={3} color="#ffffff" />
      <Lightformer form="rect" intensity={0.5} position={[0, -4, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} color="#8a8f95" />
    </Environment>
  );
}

/** Pauses rendering while the canvas is off screen. */
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

interface AiCoreProps {
  className?: string;
  /** Soft bloom on the brightest highlights. Off by default: the glass reads cleaner without it. */
  bloom?: boolean;
}

/** The KREKU Core scene: a liquid-glass sphere on fine orbits. */
export function AiCore({ className, bloom = false }: AiCoreProps) {
  const motionSafe = useMotionSafe();
  const accentId = useSystemStore((s) => s.accent);
  // phones and coarse pointers get the cheaper material and no bloom
  const lite = useMediaQuery("(max-width: 767px), (pointer: coarse)");
  const [ref, inView] = useInView<HTMLDivElement>();
  const accent = useMemo(() => new THREE.Color(ACCENTS[accentId].hex), [accentId]);

  return (
    <div ref={ref} className={className} role="img" aria-label="KREKU core: a glass sphere on orbital rings">
      <Canvas
        camera={{ position: [0, 0, 5.4], fov: 42 }}
        dpr={lite ? [1, 1.5] : [1, 1.75]}
        frameloop={!inView ? "never" : motionSafe ? "always" : "demand"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[-3, 4, 3]} intensity={1.2} />
        <Studio />
        <Halo />
        <Float speed={motionSafe ? 1 : 0} rotationIntensity={0.15} floatIntensity={0.3}>
          <GlassSphere lite={lite} />
          <InnerLight accent={accent} />
        </Float>
        <OrbitRings />
        <Satellites />
        <Sparkles count={lite ? 12 : 28} scale={5} size={1.1} speed={motionSafe ? 0.2 : 0} opacity={0.35} color={PAPER} />
        {motionSafe && <CameraRig />}
        {bloom && !lite && (
          <EffectComposer>
            <Bloom intensity={0.35} luminanceThreshold={0.65} mipmapBlur radius={0.6} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
