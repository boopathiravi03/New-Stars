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
  const coreMat = useRef<THREE.MeshBasicMaterial>(null);
  const glowMesh = useRef<THREE.Mesh>(null);
  const base = useRef(new THREE.Vector3(...position));

  // Depth factors based on Z position
  const depth = position[2];
  const depthScale = useMemo(() => THREE.MathUtils.clamp(1 + depth * 0.35, 0.78, 1.22), [depth]);
  const baseOpacity = useMemo(() => THREE.MathUtils.clamp(0.75 + depth * 0.35, 0.5, 1.0), [depth]);
  const parallaxSpeed = useMemo(() => 0.035 + (depth + 0.4) * 0.025, [depth]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = progress.current;
    if (!groupRef.current) return;

    // Organic micro-orbit float + depth parallax
    const mx = mouseRef ? mouseRef.current.x : 0;
    const my = mouseRef ? mouseRef.current.y : 0;

    groupRef.current.position.x =
      base.current.x + Math.cos(t * orbitSpeed * 0.8 + orbitOffset) * 0.035 + mx * parallaxSpeed;
    groupRef.current.position.y =
      base.current.y + Math.sin(t * orbitSpeed + orbitOffset) * 0.045 - my * parallaxSpeed;
    groupRef.current.position.z = base.current.z;

    if (glowMat.current) glowMat.current.opacity = p * 0.18 * baseOpacity;
    if (coreMat.current) coreMat.current.opacity = p * baseOpacity;

    if (glowMesh.current) {
      glowMesh.current.scale.setScalar(
        depthScale * (1 + Math.sin(t * 1.3 + orbitOffset) * 0.1)
      );
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Outer ambient glow */}
      <mesh ref={glowMesh}>
        <sphereGeometry args={[0.075 * depthScale, 16, 16]} />
        <meshBasicMaterial
          ref={glowMat}
          color="#4F7DFF"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* High-intensity nucleus dot */}
      <mesh>
        <sphereGeometry args={[0.022 * depthScale, 14, 14]} />
        <meshBasicMaterial
          ref={coreMat}
          color={depth > 0 ? "#CBE0FF" : "#9BB6E8"}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Editorial HUD Label */}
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
              gap: "4px",
              padding: "2px 6px",
              background: "rgba(5, 6, 10, 0.65)",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
              border: `1px solid rgba(160, 184, 255, ${0.12 * baseOpacity})`,
              borderRadius: "2px",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "3px",
                height: "3px",
                borderRadius: "50%",
                background: "rgba(160, 184, 255, 0.75)",
              }}
            />
            <span
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: "7.5px",
                fontWeight: 700,
                letterSpacing: "0.2em",
                color: `rgba(200, 218, 255, ${0.75 * baseOpacity})`,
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
