import { useCallback, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import StarField from "./StarField";
import Constellation from "./Constellation";

function CameraController({
  mouseRef,
  reduced,
  isMobile,
}: {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  reduced: boolean;
  isMobile: boolean;
}) {
  const { camera } = useThree();

  useFrame(() => {
    if (reduced) return;
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    if (isMobile) {
      // Subtle mobile parallax
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, mx * 0.06, 0.02);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, -my * 0.04, 0.02);
      camera.lookAt(0, -0.3, 0);
    } else {
      // Sophisticated desktop multi-axis drift
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, mx * 0.14, 0.022);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, -my * 0.09, 0.022);
      camera.lookAt(1.35 + mx * 0.03, my * -0.02, 0);
    }
  });

  return null;
}

interface HeroSceneProps {
  isMobile?: boolean;
  reduced?: boolean;
}

export default function HeroScene({ isMobile = false, reduced = false }: HeroSceneProps) {
  const mouseRef = useRef({ x: 0, y: 0 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (reduced) return;
      mouseRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    },
    [reduced]
  );

  const handleMouseLeave = useCallback(() => {
    mouseRef.current = { x: 0, y: 0 };
  }, []);

  return (
    <div
      style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "auto" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{
          antialias: !isMobile,
          alpha: true,
          powerPreference: "high-performance",
        }}
        dpr={isMobile ? [1, 1] : [1, 1.5]}
        style={{ background: "transparent", width: "100%", height: "100%" }}
      >
        <StarField count={isMobile ? 100 : 280} reduced={reduced} />

        {/* Positioned on Right 55% for Desktop, Centered-bottom for Mobile */}
        <group position={isMobile ? [0, -0.45, -0.6] : [1.95, 0.08, 0]}>
          <Constellation mouseRef={mouseRef} isMobile={isMobile} reduced={reduced} />
        </group>

        <CameraController mouseRef={mouseRef} reduced={reduced} isMobile={isMobile} />
      </Canvas>
    </div>
  );
}
