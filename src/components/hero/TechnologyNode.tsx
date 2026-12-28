import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

interface TechnologyNodeProps {
  position: [number, number, number];
  label: string;
  orbitSpeed?: number;
  orbitOffset?: number;
  showLabel?: boolean;
  progress: React.MutableRefObject<number>;
  mouseRef?: React.MutableRefObject<{ x: number; y: number }>;
}

/**
 * Each technology node carries its own subtle, coordinated animation signature
 * (WEB, MOBILE, AUTOMATION, CLOUD, SAAS, AI) while preserving exact styling.
 */
export default function TechnologyNode({
  position,
  label,
  orbitSpeed = 0.22,
  orbitOffset = 0,
  showLabel = true,
  progress,
  mouseRef,
}: TechnologyNodeProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const glowMat = useRef<THREE.MeshBasicMaterial>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);
  const glowMesh = useRef<THREE.Mesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const rippleMat = useRef<THREE.MeshBasicMaterial>(null);
  const satRef = useRef<THREE.Mesh>(null);
  const satMat = useRef<THREE.MeshBasicMaterial>(null);
  const base = useRef(new THREE.Vector3(...position));

  const depth = position[2];
  const depthScale = useMemo(() => THREE.MathUtils.clamp(1 + depth * 0.35, 0.84, 1.18), [depth]);
  const baseOpacity = useMemo(() => THREE.MathUtils.clamp(0.78 + depth * 0.3, 0.62, 1.0), [depth]);
  const parallaxSpeed = useMemo(() => 0.032 + (depth + 0.4) * 0.025, [depth]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = progress.current;
    if (!groupRef.current) return;

    const mx = mouseRef ? mouseRef.current.x : 0;
    const my = mouseRef ? mouseRef.current.y : 0;

    groupRef.current.position.x =
      base.current.x + Math.cos(t * orbitSpeed * 0.8 + orbitOffset) * 0.03 + mx * parallaxSpeed;
    groupRef.current.position.y =
      base.current.y + Math.sin(t * orbitSpeed + orbitOffset) * 0.038 - my * parallaxSpeed;
    groupRef.current.position.z = base.current.z;

    const hoverBoost = hovered ? 1.28 : 1;

    // Distinct per-node animation cycle
    let pulseScale = 1;
    let coreAlpha = 1;
    let glowAlpha = 0.17;

    if (label === "WEB") {
      // Gentle circular pulse + periodic golden flash
      const flash = Math.pow(Math.max(0, Math.sin(t * 1.4 + orbitOffset)), 8);
      pulseScale = 1 + Math.sin(t * 1.2) * 0.1 + flash * 0.2;
      glowAlpha = 0.14 + flash * 0.22;
    } else if (label === "MOBILE") {
      // Smooth opacity pulse + slight scale breathing
      coreAlpha = 0.82 + Math.sin(t * 1.6 + orbitOffset) * 0.18;
      pulseScale = 1 + Math.sin(t * 1.6 + orbitOffset) * 0.11;
    } else if (label === "AUTOMATION") {
      // Gentle expanding circular ripple returning smoothly
      const cycle = (t * 0.45 + orbitOffset * 0.2) % 1;
      if (rippleRef.current && rippleMat.current) {
        rippleRef.current.scale.setScalar((0.8 + cycle * 2.1) * depthScale);
        rippleMat.current.opacity = p * (1 - cycle) * 0.42;
      }
      pulseScale = 1 + Math.sin(t * 1.3 + orbitOffset) * 0.08;
    } else if (label === "CLOUD") {
      // Soft halo glow + tiny orbiting micro-particle
      glowAlpha = 0.15 + Math.sin(t * 0.9 + orbitOffset) * 0.07;
      if (satRef.current && satMat.current) {
        const a = t * 1.25 + orbitOffset;
        satRef.current.position.set(
          Math.cos(a) * 0.085 * depthScale,
          Math.sin(a) * 0.085 * depthScale,
          0.01
        );
        satMat.current.opacity = p * 0.72;
      }
    } else if (label === "SAAS") {
      // Slow coordinated scale pulse + warm illumination
      pulseScale = 1 + Math.sin(t * 0.95 + orbitOffset) * 0.14;
      glowAlpha = 0.16 + Math.sin(t * 0.95 + orbitOffset) * 0.08;
    } else {
      // AI — dual-phase intelligent breathing core
      pulseScale = 1 + Math.sin(t * 1.4) * 0.12 + Math.sin(t * 2.8) * 0.04;
      glowAlpha = 0.2 + Math.sin(t * 1.4) * 0.1;
    }

    if (glowMat.current) glowMat.current.opacity = p * glowAlpha * baseOpacity * hoverBoost;
    if (coreMat.current) {
      coreMat.current.opacity = p * baseOpacity * coreAlpha;
      coreMat.current.emissiveIntensity = hovered ? 0.65 : 0.3;
    }
    if (glowMesh.current) {
      glowMesh.current.scale.setScalar(depthScale * pulseScale * hoverBoost);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Expanding circular ripple ring (AUTOMATION) */}
      {label === "AUTOMATION" && (
        <mesh ref={rippleRef}>
          <ringGeometry args={[0.045, 0.056, 32]} />
          <meshBasicMaterial
            ref={rippleMat}
            color="#BE6C11"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Orbiting micro-particle (CLOUD) */}
      {label === "CLOUD" && (
        <mesh ref={satRef}>
          <sphereGeometry args={[0.011, 8, 8]} />
          <meshBasicMaterial ref={satMat} color="#BE6C11" transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Warm amber/gold aura */}
      <mesh ref={glowMesh}>
        <sphereGeometry args={[0.078 * depthScale, 16, 16]} />
        <meshBasicMaterial
          ref={glowMat}
          color="#CFAC7F"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {/* Metallic core sphere with crisp specular reflection */}
      <mesh>
        <sphereGeometry args={[0.026 * depthScale, 16, 16]} />
        <meshStandardMaterial
          ref={coreMat}
          color="#FBF7EF"
          emissive="#BE6C11"
          emissiveIntensity={0.3}
          roughness={0.14}
          metalness={0.9}
          transparent
          opacity={0}
        />
      </mesh>

      {/* Editorial HUD Label — gentle hover response */}
      {showLabel && (
        <Html
          center
          position={[0, 0.145 * depthScale, 0]}
          zIndexRange={[0, 0]}
          style={{ userSelect: "none" }}
        >
          <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "2px 7px",
              background: hovered ? "rgba(251, 247, 239, 0.98)" : "rgba(251, 247, 239, 0.9)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              border: hovered
                ? "1px solid rgba(190, 108, 17, 0.55)"
                : `1px solid rgba(222, 205, 176, ${0.95 * baseOpacity})`,
              boxShadow: hovered
                ? "0 4px 12px rgba(190, 108, 17, 0.14)"
                : "0 2px 8px rgba(31, 49, 35, 0.05)",
              borderRadius: "2px",
              transform: hovered ? "translateY(-1px) scale(1.04)" : "translateY(0) scale(1)",
              transition: "all 0.22s ease",
              cursor: "default",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "3.5px",
                height: "3.5px",
                borderRadius: "50%",
                background: "#BE6C11",
              }}
            />
            <span
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: "7.5px",
                fontWeight: 700,
                letterSpacing: "0.2em",
                color: "#1F3123",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                lineHeight: 1,
              }}
            >
              {label}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}
