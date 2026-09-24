import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface StarFieldProps {
  count?: number;
  reduced?: boolean;
}

export default function StarField({ count = 260, reduced = false }: StarFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const n = reduced ? 75 : count;

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [n]);

  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.012,
        sizeAttenuation: true,
        color: new THREE.Color("#9CA7BA"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    []
  );

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    // Gentle fade-in to light theme ambient visibility
    mat.opacity = Math.min(t * 0.14, 0.28);
    pointsRef.current.rotation.y = t * 0.0025;
    pointsRef.current.rotation.x = t * 0.0012;
  });

  return <points ref={pointsRef} geometry={geo} material={mat} />;
}
