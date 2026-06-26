"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Float } from "@react-three/drei";
import * as THREE from "three";

// Pseudo-aléatoire reproductible (même rendu à chaque chargement)
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Champ de "parpaings" flottants */
function Blocks() {
  const group = useRef<THREE.Group>(null);

  const blocks = useMemo(() => {
    const rng = seeded(7);
    return Array.from({ length: 24 }).map(() => ({
      pos: [
        (rng() - 0.5) * 12,
        (rng() - 0.5) * 8,
        (rng() - 0.5) * 6 - 1,
      ] as [number, number, number],
      rot: [rng() * Math.PI, rng() * Math.PI, rng() * Math.PI] as [
        number,
        number,
        number,
      ],
      scale: 0.5 + rng() * 0.7,
      speed: 0.6 + rng() * 1.2,
    }));
  }, []);

  // Tout le champ s'incline doucement vers le curseur
  useFrame((state) => {
    if (!group.current) return;
    const tx = state.pointer.x * 0.45;
    const ty = -state.pointer.y * 0.3;
    group.current.rotation.y +=
      (tx - group.current.rotation.y) * 0.04;
    group.current.rotation.x +=
      (ty - group.current.rotation.x) * 0.04;
  });

  return (
    <group ref={group}>
      {blocks.map((b, i) => (
        <Float
          key={i}
          speed={b.speed}
          rotationIntensity={0.6}
          floatIntensity={0.9}
        >
          <mesh position={b.pos} rotation={b.rot} scale={b.scale}>
            <boxGeometry args={[1, 0.55, 0.5]} />
            <meshStandardMaterial
              color="#171B21"
              roughness={0.85}
              metalness={0.15}
            />
            <Edges
              threshold={15}
              color={i % 4 === 0 ? "#F59E0B" : "#39424C"}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

/** Structure filaire centrale (immeuble qui "monte") */
function WireTower() {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.12;
  });

  const floors = 5;
  return (
    <group ref={ref} position={[0, -0.5, 0]}>
      {Array.from({ length: floors }).map((_, i) => (
        <mesh key={i} position={[0, i * 0.9 - 1.6, 0]}>
          <boxGeometry args={[2.2, 0.85, 2.2]} />
          <meshBasicMaterial transparent opacity={0} />
          <Edges color="#38BDF8" />
        </mesh>
      ))}
    </group>
  );
}

/** Poussière de chantier */
function Dust() {
  const positions = useMemo(() => {
    const rng = seeded(42);
    const arr = new Float32Array(220 * 3);
    for (let i = 0; i < arr.length; i++) arr[i] = (rng() - 0.5) * 20;
    return arr;
  }, []);

  const ref = useRef<THREE.Points>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#9AA3AD"
        transparent
        opacity={0.45}
        sizeAttenuation
      />
    </points>
  );
}

export default function ThreeScene() {
  return (
    <Canvas
      dpr={[1, 1.8]}
      camera={{ position: [0, 0, 9], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
    >
      <fog attach="fog" args={["#0B0D10", 7, 24]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 6, 4]} intensity={1.3} />
      <pointLight position={[-4, -2, 3]} intensity={40} color="#EA580C" />
      <Dust />
      <WireTower />
      <Blocks />
    </Canvas>
  );
}
