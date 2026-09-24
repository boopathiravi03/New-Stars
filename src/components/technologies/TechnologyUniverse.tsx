import { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface TechnologyUniverseProps {
  reducedMotion?: boolean;
}

const NODES_DATA = [
  { name: "WEB", pos: [2.1, 0.9, 0.2], color: "#3B66FF" },
  { name: "MOBILE", pos: [-2.1, 0.9, 0.4], color: "#6366F1" },
  { name: "AI", pos: [1.6, -1.3, 0.7], color: "#8B5CF6" },
  { name: "DATA", pos: [-1.6, -1.3, -0.6], color: "#3B66FF" },
  { name: "CLOUD", pos: [0, 2.2, -0.5], color: "#8B5CF6" },
  { name: "AUTOMATION", pos: [0, -2.2, 0.5], color: "#6366F1" },
  { name: "API", pos: [-2.3, -0.2, 0.2], color: "#3B66FF" },
];

function ConstellationScene({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  // Mouse coords for subtle parallax
  const pointerPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerPos.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 1.5,
        y: -(e.clientY / window.innerHeight - 0.5) * 1.5,
      };
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  // Compute line geometries connecting center (0,0,0) to each satellite node
  const lineGeometries = useMemo(() => {
    return NODES_DATA.map((node) => {
      const v = new THREE.Vector3(...(node.pos as [number, number, number]));
      return new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), v]);
    });
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (!reducedMotion) {
      if (coreRef.current) {
        const pulse = 1 + Math.sin(t * 1.6) * 0.04;
        coreRef.current.scale.set(pulse, pulse, pulse);
        coreRef.current.rotation.y = t * 0.2;
      }
      if (wireRef.current) {
        wireRef.current.rotation.y = -t * 0.15;
        wireRef.current.rotation.x = t * 0.08;
      }
      if (ringRef.current) {
        ringRef.current.rotation.z = t * 0.1;
      }
      if (groupRef.current) {
        groupRef.current.position.x = THREE.MathUtils.lerp(
          groupRef.current.position.x,
          pointerPos.current.x * 0.25,
          0.04
        );
        groupRef.current.position.y = THREE.MathUtils.lerp(
          groupRef.current.position.y,
          pointerPos.current.y * 0.2,
          0.04
        );
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central Object: NEW STARS Digital Nucleus */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.75, 32, 32]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#3B66FF"
          emissiveIntensity={0.8}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Wireframe Shell */}
      <mesh ref={wireRef}>
        <icosahedronGeometry args={[0.98, 1]} />
        <meshStandardMaterial
          color="#3B66FF"
          wireframe
          transparent
          opacity={0.65}
        />
      </mesh>

      {/* Equatorial Orbit Ring */}
      <mesh ref={ringRef} rotation={[0.4, 0.2, 0]}>
        <torusGeometry args={[1.7, 0.012, 16, 100]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.35} />
      </mesh>

      {/* Outer Halo Ring */}
      <mesh rotation={[-0.5, 0.6, 0.3]}>
        <torusGeometry args={[2.5, 0.009, 16, 100]} />
        <meshBasicMaterial color="#3B66FF" transparent opacity={0.25} />
      </mesh>

      {/* Satellite Nodes & Dynamic Connecting Lines */}
      {NODES_DATA.map((node, i) => {
        const pos = node.pos as [number, number, number];
        return (
          <group key={node.name}>
            {/* Connecting line */}
            <primitive
              object={
                new THREE.Line(
                  lineGeometries[i],
                  new THREE.LineBasicMaterial({
                    color: node.color,
                    transparent: true,
                    opacity: 0.45,
                  })
                )
              }
            />

            {/* Satellite Mesh */}
            <mesh position={pos}>
              <sphereGeometry args={[0.13, 16, 16]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive={node.color}
                emissiveIntensity={0.7}
                roughness={0.2}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function TechnologyUniverseFallback() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        boxSizing: "border-box",
      }}
    >
      <svg width="280" height="280" viewBox="0 0 280 280" style={{ overflow: "visible" }}>
        {/* Concentric Orbits */}
        <circle cx="140" cy="140" r="110" fill="none" stroke="#E2E5EA" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="140" cy="140" r="75" fill="none" stroke="#3B66FF" strokeWidth="1" opacity="0.35" />
        <circle cx="140" cy="140" r="45" fill="none" stroke="#8B5CF6" strokeWidth="0.8" opacity="0.3" />

        {/* Central Core */}
        <circle cx="140" cy="140" r="28" fill="#3B66FF" opacity="0.1" />
        <circle cx="140" cy="140" r="16" fill="#3B66FF" />
        <text
          x="140"
          y="144"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="7"
          fontWeight="800"
          letterSpacing="0.1em"
        >
          NS
        </text>

        {/* Satellites */}
        {[
          { name: "WEB", x: 215, y: 100 },
          { name: "MOBILE", x: 65, y: 100 },
          { name: "AI", x: 195, y: 195 },
          { name: "DATA", x: 85, y: 195 },
          { name: "CLOUD", x: 140, y: 35 },
          { name: "AUTOMATION", x: 140, y: 245 },
          { name: "API", x: 30, y: 140 },
        ].map((node) => (
          <g key={node.name}>
            <line x1="140" y1="140" x2={node.x} y2={node.y} stroke="#3B66FF" strokeWidth="1" opacity="0.3" />
            <circle cx={node.x} cy={node.y} r="7" fill="#FFFFFF" stroke="#3B66FF" strokeWidth="2" />
            <text
              x={node.x}
              y={node.y > 140 ? node.y + 16 : node.y - 10}
              textAnchor="middle"
              fill="#111216"
              fontSize="8"
              fontWeight="700"
              letterSpacing="0.1em"
            >
              {node.name}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function TechnologyUniverse({ reducedMotion = false }: TechnologyUniverseProps) {
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: "420px",
        background: "radial-gradient(circle at 50% 50%, #FFFFFF 0%, #F7F8FA 100%)",
        border: "1px solid #E2E5EA",
        borderRadius: "4px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Top telemetry status */}
      <div
        style={{
          position: "absolute",
          top: "1.25rem",
          left: "1.5rem",
          right: "1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 10,
          pointerEvents: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#3B66FF" }} />
          <span
            style={{
              fontSize: "0.52rem",
              fontWeight: 800,
              letterSpacing: "0.22em",
              color: "#111216",
              textTransform: "uppercase",
            }}
          >
            NEW STARS // TECHNOLOGY CORE
          </span>
        </div>
        <span
          style={{
            fontSize: "0.5rem",
            fontWeight: 700,
            letterSpacing: "0.18em",
            color: "#626875",
            textTransform: "uppercase",
          }}
        >
          CONNECTED CONSTELLATION
        </span>
      </div>

      {/* Main 3D Canvas or Fallback */}
      <div style={{ flex: 1, position: "relative" }}>
        {hasWebGL ? (
          <Canvas
            camera={{ position: [0, 0, 5.4], fov: 45 }}
            style={{ width: "100%", height: "100%" }}
            dpr={[1, 2]}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={1.3} />
            <pointLight position={[5, 8, 5]} intensity={1.6} color="#3B66FF" />
            <pointLight position={[-5, -4, -3]} intensity={0.9} color="#8B5CF6" />
            <ConstellationScene reducedMotion={reducedMotion} />
          </Canvas>
        ) : (
          <TechnologyUniverseFallback />
        )}
      </div>

      {/* Bottom overlay status */}
      <div
        style={{
          position: "absolute",
          bottom: "1rem",
          left: "1.5rem",
          right: "1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(226, 229, 234, 0.6)",
          paddingTop: "0.75rem",
          zIndex: 10,
          pointerEvents: "none",
        }}
      >
        <span
          style={{
            fontSize: "0.5rem",
            fontWeight: 600,
            letterSpacing: "0.14em",
            color: "#626875",
            textTransform: "uppercase",
          }}
        >
          ORBITING SUBSYSTEM NODES: 7
        </span>
        <span
          style={{
            fontSize: "0.5rem",
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#3B66FF",
          }}
        >
          [DYNAMIC LINKED MESH]
        </span>
      </div>
    </div>
  );
}
