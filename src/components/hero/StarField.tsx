import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface StarFieldProps {
  count?: number;
  reduced?: boolean;
}

export default function StarField({ count = 280, reduced = false }: StarFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const n = reduced ? 80 : count;

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      // Cinematic volume: wide spread in X/Y, controlled depth in Z
      pos[i * 3]     = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 9 - 1.5;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [n]);

  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.013,
        sizeAttenuation: true,
        color: new THREE.Color("#566D8E"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    // Gentle cinematic fade-in to low, ambient opacity
    mat.opacity = Math.min(t * 0.12, 0.22);
    // Subtle imperceptible drift
    pointsRef.current.rotation.y = t * 0.003;
    pointsRef.current.rotation.x = t * 0.0015;
  });

  return <points ref={pointsRef} geometry={geo} material={mat} />;
}
