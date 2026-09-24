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

// 3D constellation layout tuned for right 55% desktop composition
const NODES = [
  { label: "AI",         position: [ 0.05,  1.25,  0.35] as [number, number, number], orbitSpeed: 0.18, orbitOffset: 0.0 },
  { label: "WEB",        position: [-0.75,  0.42, -0.22] as [number, number, number], orbitSpeed: 0.24, orbitOffset: 1.1 },
  { label: "MOBILE",     position: [ 1.25,  0.48,  0.20] as [number, number, number], orbitSpeed: 0.19, orbitOffset: 2.2 },
  { label: "CLOUD",      position: [-0.65, -0.65, -0.28] as [number, number, number], orbitSpeed: 0.16, orbitOffset: 3.5 },
  { label: "SAAS",       position: [ 0.22, -1.05,  0.30] as [number, number, number], orbitSpeed: 0.22, orbitOffset: 4.2 },
  { label: "AUTOMATION", position: [ 1.15, -0.55, -0.15] as [number, number, number], orbitSpeed: 0.27, orbitOffset: 5.3 },
];

const LINE_PAIRS: [number, number][] = [
  [0, 1], // AI — WEB
  [0, 2], // AI — MOBILE
  [1, 3], // WEB — CLOUD
  [2, 5], // MOBILE — AUTOMATION
  [3, 4], // CLOUD — SAAS
  [4, 5], // SAAS — AUTOMATION
  [1, 4], // WEB — SAAS
];

const RINGS = [
  { r: 0.35, tube: 0.0022, rx: Math.PI / 2.2, ry: 0.15, rz: 0.35,  op: 0.22 },
  { r: 0.55, tube: 0.0018, rx: Math.PI / 3.2, ry: 0.45, rz: -0.2, op: 0.15 },
  { r: 0.78, tube: 0.0014, rx: Math.PI / 1.8, ry: -0.3, rz: 0.65,  op: 0.09 },
];

export default function Constellation({
  mouseRef,
  isMobile = false,
  reduced = false,
}: ConstellationProps) {
  const groupRef = useRef<THREE.Group>(null);
  const nucleusGroupRef = useRef<THREE.Group>(null);

  // Layer 1: Luminous White Core
  const coreRef = useRef<THREE.Mesh>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);

  // Layer 2: Translucent Energy Shell
  const shellRef = useRef<THREE.Mesh>(null);
  const shellMat = useRef<THREE.MeshBasicMaterial>(null);

  // Layer 3: Thin Orbital Rings
  const ringMats = useRef<(THREE.MeshBasicMaterial | null)[]>([null, null, null]);

  // Layer 4: Micro Swarm
  const swarmRef = useRef<THREE.Points>(null);
  const swarmMat = useRef<THREE.PointsMaterial>(null);

  // Layer 5: Ambient Glows
  const glowARef = useRef<THREE.Mesh>(null);
  const glowAMat = useRef<THREE.MeshBasicMaterial>(null);
  const glowBMat = useRef<THREE.MeshBasicMaterial>(null);

  const lineMats = useRef<THREE.LineBasicMaterial[]>([]);
  const nodeProgress = useRef(0);

  const anim = useRef({ core: 0, rings: 0, lines: 0, nodes: 0, swarm: 0 });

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

  const lineObjects = useMemo(() => {
    return LINE_PAIRS.map(([a, b]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(...NODES[a].position),
        new THREE.Vector3(...NODES[b].position),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: "#6D87A8",
        transparent: true,
        opacity: 0,
      });
      lineMats.current.push(mat);
      return new THREE.Line(geo, mat);
    });
  }, []);

  useEffect(() => {
    const a = anim.current;
    gsap.to(a, { core: 1, duration: 1.1, delay: 0.3, ease: "power2.inOut" });
    gsap.to(a, { rings: 1, duration: 0.9, delay: 0.7, ease: "power2.out" });
    gsap.to(a, { swarm: 1, duration: 1.0, delay: 0.9, ease: "power2.out" });
    gsap.to(a, { lines: 1, duration: 0.8, delay: 1.2, ease: "power2.out" });
    gsap.to(a, { nodes: 1, duration: 0.9, delay: 1.6, ease: "power2.out" });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const a = anim.current;
    nodeProgress.current = a.nodes;

    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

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

    if (nucleusGroupRef.current && !reduced) {
      nucleusGroupRef.current.position.x = mx * 0.02;
      nucleusGroupRef.current.position.y = -my * 0.02;
    }

    // Layer 1: Core
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.12;
      coreRef.current.rotation.x = t * 0.08;
    }
    if (coreMat.current) {
      coreMat.current.opacity = a.core;
      coreMat.current.emissiveIntensity = a.core * (0.35 + Math.sin(t * 1.5) * 0.1);
    }

    // Layer 2: Energy shell
    if (shellRef.current) {
      shellRef.current.rotation.y = -t * 0.09;
      shellRef.current.rotation.z = t * 0.05;
      shellRef.current.scale.setScalar(1 + Math.sin(t * 0.8) * 0.04);
    }
    if (shellMat.current) {
      shellMat.current.opacity = a.core * 0.18;
    }

    // Layer 3: Rings
    ringMats.current.forEach((mat, i) => {
      if (mat) mat.opacity = a.rings * RINGS[i].op;
    });

    // Layer 4: Swarm
    if (swarmRef.current) {
      swarmRef.current.rotation.y = t * 0.14;
      swarmRef.current.rotation.z = t * 0.05;
    }
    if (swarmMat.current) {
      swarmMat.current.opacity = a.swarm * 0.45;
    }

    // Layer 5: Radial glows (delicate electric blue & violet on light surface)
    if (glowARef.current) {
      glowARef.current.scale.setScalar(1 + Math.sin(t * 0.6) * 0.04);
    }
    if (glowAMat.current) {
      glowAMat.current.opacity = a.core * 0.08;
    }
    if (glowBMat.current) {
      glowBMat.current.opacity = a.core * 0.04;
    }

    // Line opacities for light theme
    lineMats.current.forEach((mat) => {
      mat.opacity = a.lines * 0.32;
    });
  });

  const visibleNodes = isMobile ? NODES.slice(0, 4) : NODES;

  return (
    <group ref={groupRef}>
      {/* Light-theme balanced studio lighting */}
      <ambientLight intensity={0.85} />
      <directionalLight position={[3, 5, 4]} intensity={0.9} color="#FFFFFF" />
      <pointLight position={[0, 0, 2]} intensity={0.8} color="#3B66FF" distance={5} />
      <pointLight position={[2, 1, 1]} intensity={0.5} color="#8B5CF6" distance={5} />

      {/* CENTRAL DIGITAL INTELLIGENCE NUCLEUS — LIGHT THEME */}
      <group ref={nucleusGroupRef}>
        {/* Layer 1: Luminous White Crystalline Core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.098, 1]} />
          <meshStandardMaterial
            ref={coreMat}
            color="#FFFFFF"
            emissive="#3B66FF"
            emissiveIntensity={0.35}
            roughness={0.12}
            metalness={0.85}
            transparent
            opacity={0}
          />
        </mesh>

        {/* Layer 2: Translucent Electric Blue Wireframe Energy Shell */}
        <mesh ref={shellRef}>
          <icosahedronGeometry args={[0.155, 2]} />
          <meshBasicMaterial
            ref={shellMat}
            color="#3B66FF"
            transparent
            opacity={0}
            wireframe
            depthWrite={false}
          />
        </mesh>

        {/* Layer 3: Thin Digital Orbital Rings (Slate-Blue) */}
        {RINGS.map((ring, i) => (
          <mesh key={i} rotation={[ring.rx, ring.ry, ring.rz]}>
            <torusGeometry args={[ring.r, ring.tube, 8, 90]} />
            <meshBasicMaterial
              ref={(el) => {
                ringMats.current[i] = el;
              }}
              color="#758FA8"
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* Layer 4: Micro-Particle Nucleus Swarm (Electric Blue) */}
        <points ref={swarmRef} geometry={swarmGeo}>
          <pointsMaterial
            ref={swarmMat}
            size={0.012}
            sizeAttenuation={true}
            color="#3B66FF"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </points>

        {/* Layer 5: Subtle Light Atmospheric Halos */}
        <mesh ref={glowARef}>
          <sphereGeometry args={[0.26, 24, 24]} />
          <meshBasicMaterial
            ref={glowAMat}
            color="#3B66FF"
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.BackSide}
          />
        </mesh>

        <mesh>
          <sphereGeometry args={[0.42, 20, 20]} />
          <meshBasicMaterial
            ref={glowBMat}
            color="#8B5CF6"
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.BackSide}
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
