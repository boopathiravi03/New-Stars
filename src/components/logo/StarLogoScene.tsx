import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

export type LogoBgMode = "obsidian" | "transparent" | "cream";

interface StarLogoSceneProps {
  mode?: LogoBgMode;
  replayKey?: number;
  className?: string;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

// Deterministic pseudo-random generator (keeps React renders pure)
function seeded(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Smooth easing curves for cinema-grade motion
function easeOutExpo(x: number) {
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}
function easeOutCubic(x: number) {
  return 1 - Math.pow(1 - x, 3);
}
function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

/**
 * Builds a razor-sharp, symmetrical, non-indexed 5-pointed faceted 3D star.
 * Every triangle face owns unique vertices so flat normals catch crisp studio reflections.
 */
function createFacetedStarGeometry(outerRadius = 1.45, innerRadius = 0.56, depth = 0.42) {
  const numPoints = 5;
  const positions: number[] = [];

  const frontCenter = new THREE.Vector3(0, 0, depth);
  const backCenter = new THREE.Vector3(0, 0, -depth);

  const outerVerts: THREE.Vector3[] = [];
  const innerVerts: THREE.Vector3[] = [];

  for (let i = 0; i < numPoints; i++) {
    // Rotate so top point sits exactly at +Y (12 o'clock)
    const outerAngle = (i * 2 * Math.PI) / numPoints + Math.PI / 2;
    outerVerts.push(
      new THREE.Vector3(Math.cos(outerAngle) * outerRadius, Math.sin(outerAngle) * outerRadius, 0)
    );

    const innerAngle = ((i + 0.5) * 2 * Math.PI) / numPoints + Math.PI / 2;
    innerVerts.push(
      new THREE.Vector3(Math.cos(innerAngle) * innerRadius, Math.sin(innerAngle) * innerRadius, 0)
    );
  }

  const pushTri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };

  for (let i = 0; i < numPoints; i++) {
    const oCurr = outerVerts[i];
    const iCurr = innerVerts[i];
    const iPrev = innerVerts[(i - 1 + numPoints) % numPoints];

    // Front facets (CCW outward winding)
    pushTri(frontCenter, iPrev, oCurr);
    pushTri(frontCenter, oCurr, iCurr);

    // Back facets (reversed winding)
    pushTri(backCenter, oCurr, iPrev);
    pushTri(backCenter, iCurr, oCurr);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates deterministic particle positions that spiral into a 5-pointed star outline.
 */
function createStarParticles(count = 260) {
  const startPositions = new Float32Array(count * 3);
  const targetPositions = new Float32Array(count * 3);
  const currentPositions = new Float32Array(count * 3);
  const numPoints = 5;
  const outerR = 1.48;
  const innerR = 0.58;

  // Build star perimeter vertices
  const perimeter: THREE.Vector2[] = [];
  for (let i = 0; i < numPoints * 2; i++) {
    const isOuter = i % 2 === 0;
    const r = isOuter ? outerR : innerR;
    const angle = (i * Math.PI) / numPoints + Math.PI / 2;
    perimeter.push(new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r));
  }

  for (let i = 0; i < count; i++) {
    // Target on star perimeter with subtle jitter for shimmering star-dust edge
    const segIdx = Math.floor(seeded(i * 3 + 1) * perimeter.length);
    const nextIdx = (segIdx + 1) % perimeter.length;
    const lerpT = seeded(i * 3 + 2);
    const pA = perimeter[segIdx];
    const pB = perimeter[nextIdx];
    const jitter = (seeded(i * 3 + 3) - 0.5) * 0.14;
    const tx = THREE.MathUtils.lerp(pA.x, pB.x, lerpT) + jitter;
    const ty = THREE.MathUtils.lerp(pA.y, pB.y, lerpT) + jitter;
    const tz = (seeded(i * 5 + 4) - 0.5) * 0.28;

    targetPositions[i * 3] = tx;
    targetPositions[i * 3 + 1] = ty;
    targetPositions[i * 3 + 2] = tz;

    // Start scattered widely in 3D space
    const angle = seeded(i * 7 + 5) * Math.PI * 2;
    const rad = 2.6 + seeded(i * 7 + 6) * 3.8;
    startPositions[i * 3] = Math.cos(angle) * rad;
    startPositions[i * 3 + 1] = Math.sin(angle) * rad * 0.72;
    startPositions[i * 3 + 2] = (seeded(i * 7 + 7) - 0.5) * 3.5;

    currentPositions[i * 3] = startPositions[i * 3];
    currentPositions[i * 3 + 1] = startPositions[i * 3 + 1];
    currentPositions[i * 3 + 2] = startPositions[i * 3 + 2];
  }

  return { startPositions, targetPositions, currentPositions };
}

function StarRig({ mode, replayKey }: { mode: LogoBgMode; replayKey: number }) {
  const startTimeRef = useRef<number | null>(null);
  const starGroupRef = useRef<THREE.Group>(null);
  const reflectionRef = useRef<THREE.Group>(null);
  const igniteRef = useRef<THREE.Mesh>(null);
  const igniteMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const wave1Ref = useRef<THREE.Mesh>(null);
  const wave1MatRef = useRef<THREE.MeshBasicMaterial>(null);
  const wave2Ref = useRef<THREE.Mesh>(null);
  const wave2MatRef = useRef<THREE.MeshBasicMaterial>(null);
  const raysGroupRef = useRef<THREE.Group>(null);
  const sweepLightRef = useRef<THREE.PointLight>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const particleMatRef = useRef<THREE.PointsMaterial>(null);

  // Reset timeline on replay
  useEffect(() => {
    startTimeRef.current = null;
  }, [replayKey]);

  const outerStarGeo = useMemo(() => createFacetedStarGeometry(1.42, 0.55, 0.42), []);
  const innerGoldGeo = useMemo(() => createFacetedStarGeometry(0.84, 0.33, 0.45), []);
  const { startPositions, targetPositions, currentPositions } = useMemo(
    () => createStarParticles(240),
    []
  );

  const particlesGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(currentPositions, 3));
    return geo;
  }, [currentPositions]);

  // 5 converging metallic ray angles aligned with the 5 star points
  const rayAngles = useMemo(
    () => [0, 1, 2, 3, 4].map((i) => (i * 2 * Math.PI) / 5 + Math.PI / 2),
    []
  );

  const silverColor = mode === "cream" ? "#445648" : "#F0F2F7";
  const goldColor = mode === "cream" ? "#BE6C11" : "#E6C992";
  const particleColor = mode === "cream" ? "#BE6C11" : "#FFF3D6";

  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    if (startTimeRef.current === null) {
      startTimeRef.current = now;
    }
    const t = now - startTimeRef.current;

    // 1. Center Ignition Point (0.0s -> 1.6s)
    if (igniteRef.current && igniteMatRef.current) {
      const grow = easeOutExpo(clamp01(t / 0.7));
      const fade = 1 - easeOutCubic(clamp01((t - 1.55) / 0.85));
      const scale = 0.04 + grow * 0.28 + Math.sin(t * 9) * 0.015 * fade;
      igniteRef.current.scale.setScalar(Math.max(0.001, scale));
      igniteMatRef.current.opacity = clamp01(grow * fade * 0.95);
    }

    // 2. Subtle Expanding Energy Waves (0.55s -> 2.8s)
    const updateWave = (
      mesh: THREE.Mesh | null,
      mat: THREE.MeshBasicMaterial | null,
      offset: number
    ) => {
      if (!mesh || !mat) return;
      const p = clamp01((t - offset) / 1.9);
      const e = easeOutCubic(p);
      mesh.scale.setScalar(0.15 + e * 3.1);
      mat.opacity = (1 - p) * (p > 0 ? 0.34 : 0);
    };
    updateWave(wave1Ref.current, wave1MatRef.current, 0.5);
    updateWave(wave2Ref.current, wave2MatRef.current, 0.95);

    // 3. Converging Metallic Light Rays (1.1s -> 3.4s)
    if (raysGroupRef.current) {
      const pIn = easeOutExpo(clamp01((t - 0.95) / 1.35));
      const pOut = easeOutCubic(clamp01((t - 2.65) / 0.95));
      const visible = t >= 0.9 && t <= 3.7;
      raysGroupRef.current.visible = visible;
      raysGroupRef.current.children.forEach((child, idx) => {
        const angle = rayAngles[idx];
        const dist = (1 - pIn) * 3.8 + 0.55;
        child.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, -0.05);
        child.rotation.z = angle - Math.PI / 2;
        const scaleY = (0.3 + pIn * 1.4) * (1 - pOut * 0.9);
        child.scale.set(0.75 + (1 - pOut) * 0.4, Math.max(0.01, scaleY), 1);
      });
    }

    // 4. Converging Star-Dust Particles (0.7s -> 3.8s, gentle shimmer afterward)
    if (particlesRef.current && particleMatRef.current) {
      const attr = particlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const converge = easeOutExpo(clamp01((t - 0.65) / 2.25));
      const shimmer = clamp01((t - 2.8) / 1.2);

      for (let i = 0; i < arr.length; i += 3) {
        const drift = shimmer * Math.sin(t * 1.6 + i * 0.13) * 0.035;
        arr[i] = THREE.MathUtils.lerp(startPositions[i], targetPositions[i], converge) + drift;
        arr[i + 1] =
          THREE.MathUtils.lerp(startPositions[i + 1], targetPositions[i + 1], converge) + drift;
        arr[i + 2] = THREE.MathUtils.lerp(startPositions[i + 2], targetPositions[i + 2], converge);
      }
      attr.needsUpdate = true;

      const fadeIn = easeOutCubic(clamp01((t - 0.5) / 0.8));
      const settleAlpha = THREE.MathUtils.lerp(0.88, 0.34, clamp01((t - 3.3) / 1.6));
      particleMatRef.current.opacity = fadeIn * settleAlpha;
    }

    // 5. Main 3D Faceted Star Formation, Rotation & Graceful Settle (1.5s -> 7s+)
    const starAppear = easeOutExpo(clamp01((t - 1.45) / 1.85));
    const settleRot = easeOutCubic(clamp01((t - 1.45) / 2.85));
    const idleFloat = t > 4.2 ? Math.sin((t - 4.2) * 0.65) * 0.08 : 0;
    const idleTilt = t > 4.2 ? Math.cos((t - 4.2) * 0.45) * 0.03 : 0;

    const rotY = (1 - settleRot) * -1.35 + idleFloat;
    const rotX = (1 - settleRot) * 0.28 + idleTilt;
    const scale = Math.max(0.001, starAppear * (1 + (t > 4.2 ? Math.sin((t - 4.2) * 0.9) * 0.012 : 0)));

    if (starGroupRef.current) {
      starGroupRef.current.scale.setScalar(scale);
      starGroupRef.current.rotation.set(rotX, rotY, 0);
      starGroupRef.current.position.y = mode === "obsidian" ? 0.55 : 0.08;
    }

    // Mirror floor reflection in obsidian mode (like reference image 2)
    if (reflectionRef.current) {
      reflectionRef.current.visible = mode === "obsidian";
      reflectionRef.current.scale.set(scale, -scale * 0.72, scale);
      reflectionRef.current.rotation.set(-rotX, rotY, 0);
      reflectionRef.current.position.y = -1.78;
    }

    // 6. Diagonal Metallic Specular Light Sweep (5.1s -> 6.8s, gentle ambient pulse later)
    if (sweepLightRef.current) {
      const sweepP = clamp01((t - 5.0) / 1.65);
      if (t >= 5.0 && t <= 6.8) {
        sweepLightRef.current.position.x = THREE.MathUtils.lerp(-4.5, 4.5, sweepP);
        sweepLightRef.current.position.y = THREE.MathUtils.lerp(2.2, -0.4, sweepP);
        sweepLightRef.current.intensity = Math.sin(sweepP * Math.PI) * 32;
      } else {
        sweepLightRef.current.position.set(2.4 + Math.sin(t * 0.4) * 1.1, 1.8, 2.8);
        sweepLightRef.current.intensity = 6;
      }
    }
  });

  return (
    <>
      {/* Studio Softbox Environment for Luxury Chrome & Champagne-Gold Reflections */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={[mode === "cream" ? "#F6EFE2" : "#0B0C10"]} />
        {/* Main Cool Silver Key Softbox */}
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#FFFFFF"
          scale={[10, 8, 1]}
          position={[5, 5, 4]}
          target={[0, 0, 0]}
        />
        {/* Warm Champagne-Gold Fill Panel */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#F5D7A1"
          scale={[9, 6, 1]}
          position={[-6, 2.5, 2]}
          target={[0, 0, 0]}
        />
        {/* Twin Crisp Rim Strips for Glowing Star Edges */}
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#F7F8FC"
          scale={[1.8, 12, 1]}
          position={[-4, 1, -3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.8}
          color="#F4D39B"
          scale={[1.8, 12, 1]}
          position={[4, 1, -3]}
          target={[0, 0, 0]}
        />
        {/* Top Ring Ceiling Highlight */}
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#FFFFFF"
          scale={9}
          position={[0, 7, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={mode === "cream" ? 0.8 : 0.22} />
      <directionalLight position={[4, 5, 5]} intensity={1.8} color="#FFFFFF" />
      <directionalLight position={[-5, -2, 3]} intensity={1.0} color="#E6C992" />
      <pointLight ref={sweepLightRef} position={[0, 1.5, 2.6]} intensity={8} color="#FFF4DC" distance={10} />

      {/* Center White Light Ignition */}
      <mesh ref={igniteRef} position={[0, mode === "obsidian" ? 0.55 : 0.08, 0.5]}>
        <sphereGeometry args={[0.32, 24, 24]} />
        <meshBasicMaterial ref={igniteMatRef} color="#FFFFFF" transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Expanding Energy Waves */}
      <mesh ref={wave1Ref} position={[0, mode === "obsidian" ? 0.55 : 0.08, -0.1]}>
        <ringGeometry args={[0.92, 0.96, 72]} />
        <meshBasicMaterial
          ref={wave1MatRef}
          color={mode === "cream" ? "#BE6C11" : "#E6C992"}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={wave2Ref} position={[0, mode === "obsidian" ? 0.55 : 0.08, -0.12]}>
        <ringGeometry args={[0.94, 0.965, 72]} />
        <meshBasicMaterial
          ref={wave2MatRef}
          color={mode === "cream" ? "#1F3123" : "#DCE3F0"}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* 5 Converging Metallic Light Rays */}
      <group ref={raysGroupRef} position={[0, mode === "obsidian" ? 0.55 : 0.08, 0]} visible={false}>
        {rayAngles.map((angle, i) => (
          <mesh key={i} rotation={[0, 0, angle - Math.PI / 2]}>
            <planeGeometry args={[0.045, 2.4]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? "#FFF4D8" : "#FFFFFF"}
              transparent
              opacity={0.72}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Converging Luminous Particle Trail */}
      <points
        ref={particlesRef}
        geometry={particlesGeo}
        position={[0, mode === "obsidian" ? 0.55 : 0.08, 0.1]}
      >
        <pointsMaterial
          ref={particleMatRef}
          size={0.042}
          sizeAttenuation
          color={particleColor}
          transparent
          opacity={0}
          blending={mode === "cream" ? THREE.NormalBlending : THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Main Faceted 3D Metallic Star */}
      <group ref={starGroupRef}>
        {/* Outer Polished Silver Star */}
        <mesh geometry={outerStarGeo}>
          <meshStandardMaterial
            color={silverColor}
            metalness={1.0}
            roughness={0.075}
            flatShading
            envMapIntensity={1.65}
          />
        </mesh>

        {/* Subtle Inner Champagne-Gold Bevel Star */}
        <mesh geometry={innerGoldGeo}>
          <meshStandardMaterial
            color={goldColor}
            metalness={1.0}
            roughness={0.14}
            flatShading
            envMapIntensity={1.55}
          />
        </mesh>
      </group>

      {/* Subtle Glossy Obsidian Floor Reflection */}
      <group ref={reflectionRef}>
        <mesh geometry={outerStarGeo}>
          <meshStandardMaterial
            color={silverColor}
            metalness={1.0}
            roughness={0.28}
            flatShading
            transparent
            opacity={0.16}
            envMapIntensity={0.8}
          />
        </mesh>
      </group>
    </>
  );
}

export default function StarLogoScene({
  mode = "obsidian",
  replayKey = 0,
  className,
  onCanvasReady,
}: StarLogoSceneProps) {
  return (
    <Canvas
      className={className}
      camera={{ position: [0, 0, 5.4], fov: 40 }}
      dpr={[1, 2]}
      gl={{
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.25,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        onCanvasReady?.(gl.domElement);
      }}
      style={{
        width: "100%",
        height: "100%",
        background: "transparent",
      }}
    >
      <StarRig mode={mode} replayKey={replayKey} />
    </Canvas>
  );
}
