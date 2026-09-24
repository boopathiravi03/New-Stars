import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface StarFieldProps { count?: number; reduced?: boolean; }

export default function StarField({ count = 320, reduced = false }: StarFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
    const n = reduced ? 100 : count;

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i*3]   = (Math.random() - 0.5) * 22;
      pos[i*3+1] = (Math.random() - 0.5) * 14;
      pos[i*3+2] = (Math.random() - 0.5) * 8 - 1;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [n]);

  const mat = useMemo(() => new THREE.PointsMaterial({
    size: 0.02, sizeAttenuation: true, color: new THREE.Color("#8BA0CC"),
    transparent: true, opacity: 0, depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    mat.opacity = Math.min(t * 0.15, 0.28);
    pointsRef.current.rotation.y = t * 0.005;
    pointsRef.current.rotation.x = t * 0.002;
  });

  return <points ref={pointsRef} geometry={geo} material={mat} />;
}

