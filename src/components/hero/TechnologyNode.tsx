import { useMemo, useRef } from "react";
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

export default function TechnologyNode({
  position,
  label,
  orbitSpeed = 0.22,
  orbitOffset = 0,
  showLabel = true,
  progress,
  mouseRef,
}: TechnologyNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const glowMat = useRef<THREE.MeshBasicMaterial>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);
  const glowMesh = useRef<THREE.Mesh>(null);
  const base = useRef(new THREE.Vector3(...position));

  const depth = position[2];
  const depthScale = useMemo(() => THREE.MathUtils.clamp(1 + depth * 0.35, 0.8, 1.2), [depth]);
  const baseOpacity = useMemo(() => THREE.MathUtils.clamp(0.75 + depth * 0.35, 0.55, 1.0), [depth]);
  const parallaxSpeed = useMemo(() => 0.035 + (depth + 0.4) * 0.025, [depth]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = progress.current;
    if (!groupRef.current) return;

    const mx = mouseRef ? mouseRef.current.x : 0;
    const my = mouseRef ? mouseRef.current.y : 0;

    groupRef.current.position.x =
      base.current.x + Math.cos(t * orbitSpeed * 0.8 + orbitOffset) * 0.035 + mx * parallaxSpeed;
    groupRef.current.position.y =
      base.current.y + Math.sin(t * orbitSpeed + orbitOffset) * 0.045 - my * parallaxSpeed;
    groupRef.current.position.z = base.current.z;

    if (glowMat.current) glowMat.current.opacity = p * 0.16 * baseOpacity;
    if (coreMat.current) coreMat.current.opacity = p * baseOpacity;

    if (glowMesh.current) {
      glowMesh.current.scale.setScalar(
        depthScale * (1 + Math.sin(t * 1.3 + orbitOffset) * 0.09)
      );
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Light-theme electric blue/violet aura */}
      <mesh ref={glowMesh}>
        <sphereGeometry args={[0.075 * depthScale, 16, 16]} />
        <meshBasicMaterial
          ref={glowMat}
          color="#3B66FF"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Light metallic core sphere with crisp specular reflection */}
      <mesh>
        <sphereGeometry args={[0.024 * depthScale, 16, 16]} />
        <meshStandardMaterial
          ref={coreMat}
          color="#FFFFFF"
          emissive="#3B66FF"
          emissiveIntensity={0.25}
          roughness={0.15}
          metalness={0.85}
          transparent
          opacity={0}
        />
      </mesh>

      {/* Editorial HUD Label — Light Theme */}
      {showLabel && (
        <Html
          center
          position={[0, 0.15 * depthScale, 0]}
          zIndexRange={[0, 0]}
          style={{ pointerEvents: "none", userSelect: "none" }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "2px 7px",
              background: "rgba(255, 255, 255, 0.88)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              border: `1px solid rgba(228, 231, 236, ${0.9 * baseOpacity})`,
              boxShadow: "0 2px 8px rgba(17, 18, 22, 0.05)",
              borderRadius: "2px",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "3.5px",
                height: "3.5px",
                borderRadius: "50%",
                background: "#3B66FF",
              }}
            />
            <span
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: "7.5px",
                fontWeight: 700,
                letterSpacing: "0.2em",
                color: "#111216",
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
