import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import TechnologyNode from "./TechnologyNode";

interface ConstellationProps {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile?: boolean;
  reduced?: boolean;
}

// Sophisticated 3D constellation layout with Z-depth variation
// Designed to sit on the right 55% of viewport without encroaching on headline
const NODES = [
  { label: "AI",         position: [ 0.05,  1.25,  0.35] as [number, number, number], orbitSpeed: 0.18, orbitOffset: 0.0 },
  { label: "WEB",        position: [-0.75,  0.42, -0.22] as [number, number, number], orbitSpeed: 0.24, orbitOffset: 1.1 },
  { label: "MOBILE",     position: [ 1.25,  0.48,  0.20] as [number, number, number], orbitSpeed: 0.19, orbitOffset: 2.2 },
  { label: "CLOUD",      position: [-0.65, -0.65, -0.28] as [number, number, number], orbitSpeed: 0.16, orbitOffset: 3.5 },
  { label: "SAAS",       position: [ 0.22, -1.05,  0.30] as [number, number, number], orbitSpeed: 0.22, orbitOffset: 4.2 },
  { label: "AUTOMATION", position: [ 1.15, -0.55, -0.15] as [number, number, number], orbitSpeed: 0.27, orbitOffset: 5.3 },
];

// Refined, intentional astronomical connections
const LINE_PAIRS: [number, number][] = [
  [0, 1], // AI — WEB
  [0, 2], // AI — MOBILE
  [1, 3], // WEB — CLOUD
  [2, 5], // MOBILE — AUTOMATION
  [3, 4], // CLOUD — SAAS
  [4, 5], // SAAS — AUTOMATION
  [1, 4], // WEB — SAAS (diagonal stabilization chord)
];

// Orbital rings with distinct inclinations
const RINGS = [
  { r: 0.35, tube: 0.0022, rx: Math.PI / 2.2, ry: 0.15, rz: 0.35,  op: 0.15 },
  { r: 0.55, tube: 0.0018, rx: Math.PI / 3.2, ry: 0.45, rz: -0.2, op: 0.09 },
  { r: 0.78, tube: 0.0014, rx: Math.PI / 1.8, ry: -0.3, rz: 0.65,  op: 0.05 },
];

export default function Constellation({
  mouseRef,
  isMobile = false,
  reduced = false,
}: ConstellationProps) {
  const groupRef = useRef<THREE.Group>(null);
  const nucleusGroupRef = useRef<THREE.Group>(null);

  // Layer 1: Core
  const coreRef = useRef<THREE.Mesh>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);

  // Layer 2: Energy shell
  const shellRef = useRef<THREE.Mesh>(null);
  const shellMat = useRef<THREE.MeshBasicMaterial>(null);

  // Layer 3: Orbital rings
  const ringMats = useRef<(THREE.MeshBasicMaterial | null)[]>([null, null, null]);

  // Layer 4: Swarm particles
  const swarmRef = useRef<THREE.Points>(null);
  const swarmMat = useRef<THREE.PointsMaterial>(null);

  // Layer 5: Ambient radial glows
  const glowARef = useRef<THREE.Mesh>(null);
  const glowAMat = useRef<THREE.MeshBasicMaterial>(null);
  const glowBMat = useRef<THREE.MeshBasicMaterial>(null);

  const lineMats = useRef<THREE.LineBasicMaterial[]>([]);
  const nodeProgress = useRef(0);

  const anim = useRef({ core: 0, rings: 0, lines: 0, nodes: 0, swarm: 0 });

  // Generate Layer 4 micro-particle swarm around nucleus
  const swarmGeo = useMemo(() => {
    const count = 36;
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 0.22 + Math.random() * 0.24;
      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  // Constellation lines
  const lineObjects = useMemo(() => {
    return LINE_PAIRS.map(([a, b]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(...NODES[a].position),
        new THREE.Vector3(...NODES[b].position),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: "#4A6E9E",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      });
      lineMats.current.push(mat);
      return new THREE.Line(geo, mat);
    });
  }, []);

  // Entrance timeline
  useEffect(() => {
    const a = anim.current;
    gsap.to(a, { core: 1, duration: 1.1, delay: 0.4, ease: "power2.inOut" });
    gsap.to(a, { rings: 1, duration: 0.9, delay: 0.9, ease: "power2.out" });
    gsap.to(a, { swarm: 1, duration: 1.0, delay: 1.1, ease: "power2.out" });
    gsap.to(a, { lines: 1, duration: 0.8, delay: 1.4, ease: "power2.out" });
    gsap.to(a, { nodes: 1, duration: 0.9, delay: 1.9, ease: "power2.out" });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const a = anim.current;
    nodeProgress.current = a.nodes;

    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    // Multi-speed parallax: Whole constellation group follows cursor smoothly
    if (groupRef.current && !reduced) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        mx * 0.08,
        0.025
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -my * 0.06,
        0.025
      );
    }

    // Micro-parallax on central nucleus
    if (nucleusGroupRef.current && !reduced) {
      nucleusGroupRef.current.position.x = mx * 0.02;
      nucleusGroupRef.current.position.y = -my * 0.02;
    }

    // Layer 1: Core dual-axis slow rotation & emission
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.12;
      coreRef.current.rotation.x = t * 0.08;
    }
    if (coreMat.current) {
      coreMat.current.opacity = a.core;
      coreMat.current.emissiveIntensity = a.core * (1.1 + Math.sin(t * 1.5) * 0.15);
    }

    // Layer 2: Energy shell breathing rotation
    if (shellRef.current) {
      shellRef.current.rotation.y = -t * 0.09;
      shellRef.current.rotation.z = t * 0.05;
      shellRef.current.scale.setScalar(1 + Math.sin(t * 0.8) * 0.04);
    }
    if (shellMat.current) {
      shellMat.current.opacity = a.core * 0.11;
    }

    // Layer 3: Orbital rings opacity
    ringMats.current.forEach((mat, i) => {
      if (mat) mat.opacity = a.rings * RINGS[i].op;
    });

    // Layer 4: Micro-swarm orbital motion
    if (swarmRef.current) {
      swarmRef.current.rotation.y = t * 0.15;
      swarmRef.current.rotation.z = t * 0.06;
    }
    if (swarmMat.current) {
      swarmMat.current.opacity = a.swarm * 0.38;
    }

    // Layer 5: Radial glows
    if (glowARef.current) {
      glowARef.current.scale.setScalar(1 + Math.sin(t * 0.6) * 0.04);
    }
    if (glowAMat.current) {
      glowAMat.current.opacity = a.core * 0.1;
    }
    if (glowBMat.current) {
      glowBMat.current.opacity = a.core * 0.045;
    }

    // Constellation lines opacity
    lineMats.current.forEach((mat) => {
      mat.opacity = a.lines * 0.15;
    });
  });

  const visibleNodes = isMobile ? NODES.slice(0, 4) : NODES;

  return (
    <group ref={groupRef}>
      {/* Cinematic subtle lighting */}
      <ambientLight intensity={0.16} />
      <pointLight position={[0, 0, 2]} intensity={0.9} color="#4F7DFF" distance={6} />
      <pointLight position={[2, 1, 1]} intensity={0.35} color="#A8C0FF" distance={5} />

      {/* CENTRAL DIGITAL INTELLIGENCE NUCLEUS */}
      <group ref={nucleusGroupRef}>
        {/* Layer 1: Crystalline Luminous Core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.095, 1]} />
          <meshStandardMaterial
            ref={coreMat}
            color="#DCE8FF"
            emissive="#3B62FF"
            emissiveIntensity={0}
            roughness={0.2}
            metalness={0.8}
            transparent
            opacity={0}
          />
        </mesh>

        {/* Layer 2: Translucent Energy Shell */}
        <mesh ref={shellRef}>
          <icosahedronGeometry args={[0.155, 2]} />
          <meshBasicMaterial
            ref={shellMat}
            color="#688DFF"
            transparent
            opacity={0}
            wireframe
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Layer 3: Thin Digital Orbital Rings */}
        {RINGS.map((ring, i) => (
          <mesh key={i} rotation={[ring.rx, ring.ry, ring.rz]}>
            <torusGeometry args={[ring.r, ring.tube, 8, 90]} />
            <meshBasicMaterial
              ref={(el) => {
                ringMats.current[i] = el;
              }}
              color="#5F82C9"
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* Layer 4: Micro-Particle Nucleus Swarm */}
        <points ref={swarmRef} geometry={swarmGeo}>
          <pointsMaterial
            ref={swarmMat}
            size={0.011}
            sizeAttenuation={true}
            color="#8DB2FF"
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* Layer 5: Subtle Radial Atmospheric Halo */}
        <mesh ref={glowARef}>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshBasicMaterial
            ref={glowAMat}
            color="#466CDB"
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <mesh>
          <sphereGeometry args={[0.42, 20, 20]} />
          <meshBasicMaterial
            ref={glowBMat}
            color="#223685"
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* CONSTELLATION NETWORK LINES */}
      {lineObjects.map((lineObj, i) => (
        <primitive key={i} object={lineObj} />
      ))}

      {/* TECHNOLOGY NODES */}
      {visibleNodes.map((node, i) => (
        <TechnologyNode
          key={i}
          position={node.position}
          label={node.label}
          orbitSpeed={node.orbitSpeed}
          orbitOffset={node.orbitOffset}
          showLabel={!isMobile}
          progress={nodeProgress}
          mouseRef={mouseRef}
        />
      ))}
    </group>
  );
}
