import { useRef } from "react";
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
}

export default function TechnologyNode({
  position, label, orbitSpeed = 0.22, orbitOffset = 0, showLabel = true, progress
}: TechnologyNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const glowMat  = useRef<THREE.MeshBasicMaterial>(null);
  const coreMat  = useRef<THREE.MeshBasicMaterial>(null);
  const glowMesh = useRef<THREE.Mesh>(null);
  const base = useRef(new THREE.Vector3(...position));

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = progress.current;
    if (!groupRef.current) return;
    groupRef.current.position.x = base.current.x + Math.cos(t * orbitSpeed * 0.8 + orbitOffset) * 0.04;
    groupRef.current.position.y = base.current.y + Math.sin(t * orbitSpeed       + orbitOffset) * 0.06;
    groupRef.current.position.z = base.current.z;
    if (glowMat.current)  glowMat.current.opacity  = p * 0.22;
    if (coreMat.current)  coreMat.current.opacity  = p;
    if (glowMesh.current) glowMesh.current.scale.setScalar(1 + Math.sin(t * 1.2 + orbitOffset) * 0.12);
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh ref={glowMesh}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshBasicMaterial ref={glowMat} color="#4F7DFF" transparent opacity={0}
          depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshBasicMaterial ref={coreMat} color="#A8C0FF" transparent opacity={0}
          depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {showLabel && (
        <Html center position={[0, 0.18, 0]} zIndexRange={[0,0]}
          style={{ pointerEvents:"none", userSelect:"none" }}>
          <span style={{
            fontFamily:"Inter,system-ui,sans-serif", fontSize:"8px", fontWeight:600,
            letterSpacing:"0.14em", color:"rgba(160,184,255,0.7)", textTransform:"uppercase",
            whiteSpace:"nowrap"
          }}>{label}</span>
        </Html>
      )}
    </group>
  );
}
