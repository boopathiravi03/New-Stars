import { Component, Suspense, useMemo, type ReactNode } from "react";
import { useGLTF } from "@react-three/drei";

class ModelGuard extends Component<{ fallback: ReactNode; children: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    return this.state.err ? this.props.fallback : this.props.children;
  }
}

function InnerGltf({
  url,
  scale,
  position,
  rotation,
}: {
  url: string;
  scale: number;
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={cloned} scale={scale} position={position} rotation={rotation} />;
}

/**
 * Safe loader for downloaded CC0 Poly Haven GLTF models inside public/models/.
 * Shows a clean sculpted geometric fallback while streaming or if an asset fails.
 */
export default function LoadedModelProp({
  url,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  fallbackColor = "#D4AF37",
}: {
  url: string;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  fallbackColor?: string;
}) {
  const fallback = (
    <mesh position={[position[0], position[1] + 0.14, position[2]]}>
      <octahedronGeometry args={[0.14, 0]} />
      <meshStandardMaterial color={fallbackColor} metalness={0.85} roughness={0.25} />
    </mesh>
  );
  return (
    <ModelGuard fallback={fallback}>
      <Suspense fallback={fallback}>
        <InnerGltf url={url} scale={scale} position={position} rotation={rotation} />
      </Suspense>
    </ModelGuard>
  );
}
