import { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ProcessSceneProps {
  activeStageIndex: number;
  reducedMotion?: boolean;
}

const STAGE_VISUAL_LABELS = [
  "ONE SMALL STAR",
  "CONNECTED NETWORK",
  "DIGITAL PRODUCT",
  "TECHNOLOGY SYSTEM",
  "DIAGNOSTIC SCANNER",
  "LAUNCH TRAJECTORY",
  "FULL CONSTELLATION",
];

const TECH_NODES = [
  { name: "WEB", pos: [1.8, 0.7, 0.2], color: "#3B66FF" },
  { name: "MOBILE", pos: [-1.8, 0.7, 0.3], color: "#6366F1" },
  { name: "AI", pos: [1.4, -1.2, 0.6], color: "#8B5CF6" },
  { name: "API", pos: [-1.4, -1.2, -0.5], color: "#3B66FF" },
  { name: "DATABASE", pos: [0, 1.9, -0.4], color: "#8B5CF6" },
  { name: "CLOUD", pos: [0, -1.9, 0.4], color: "#6366F1" },
];

function EvolvingStarScene({
  activeStageIndex,
  reducedMotion,
}: {
  activeStageIndex: number;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const starCoreRef = useRef<THREE.Mesh>(null);
  const wireShellRef = useRef<THREE.Mesh>(null);
  const orbit1Ref = useRef<THREE.Mesh>(null);
  const orbit2Ref = useRef<THREE.Mesh>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const launchBeaconRef = useRef<THREE.Mesh>(null);

  // Scattered particles gathering for Stage 0 (Discover)
  const gatherParticles = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 35; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 1.1 + Math.random() * 2.0;
      const sinPhi = Math.sin(phi);
      pts.push(new THREE.Vector3(r * sinPhi * Math.cos(theta), r * sinPhi * Math.sin(theta), r * Math.cos(phi)));
    }
    return pts;
  }, []);

  // Connected network nodes for Stage 1 (Define)
  const networkNodes = useMemo(() => {
    return [
      new THREE.Vector3(1.1, 0.8, 0.3),
      new THREE.Vector3(-1.1, 0.6, -0.4),
      new THREE.Vector3(0.4, -1.2, 0.5),
      new THREE.Vector3(-0.5, -1.1, -0.3),
      new THREE.Vector3(0.9, -0.4, -0.6),
    ];
  }, []);

  // Scale constellation nodes for Stage 6 (Scale)
  const constellationNodes = useMemo(() => {
    return [
      new THREE.Vector3(2.2, 1.2, 0),
      new THREE.Vector3(-2.2, 1.2, 0.3),
      new THREE.Vector3(1.8, -1.4, 0.5),
      new THREE.Vector3(-1.8, -1.4, -0.5),
      new THREE.Vector3(0, 2.3, -0.4),
      new THREE.Vector3(0, -2.3, 0.4),
      new THREE.Vector3(2.5, -0.2, -0.3),
      new THREE.Vector3(-2.5, -0.2, 0.3),
    ];
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (!reducedMotion) {
      // Rotate central star
      if (starCoreRef.current) {
        const pulse = 1 + Math.sin(t * 1.8) * 0.05;
        starCoreRef.current.scale.set(pulse, pulse, pulse);
        starCoreRef.current.rotation.y = t * 0.22;
      }
      if (wireShellRef.current) {
        wireShellRef.current.rotation.y = -t * 0.15;
        wireShellRef.current.rotation.x = t * 0.08;
      }

      // Orbits
      if (orbit1Ref.current) orbit1Ref.current.rotation.z = t * 0.12;
      if (orbit2Ref.current) orbit2Ref.current.rotation.x = t * 0.14;

      // Scanning ring for Stage 4 (Test)
      if (scanRingRef.current) {
        scanRingRef.current.position.y = Math.sin(t * 2.8) * 1.5;
      }

      // Launch trajectory beacon for Stage 5 (Launch)
      if (launchBeaconRef.current) {
        const launchR = 1.2 + ((t * 1.5) % 3.0);
        launchBeaconRef.current.position.x = Math.cos(t * 1.2) * launchR;
        launchBeaconRef.current.position.y = Math.sin(t * 1.2) * launchR;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central Star: Glowing Core */}
      <mesh ref={starCoreRef}>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#3B66FF"
          emissiveIntensity={0.85}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Wireframe Shell */}
      <mesh ref={wireShellRef}>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshStandardMaterial
          color="#3B66FF"
          wireframe
          transparent
          opacity={0.65}
        />
      </mesh>

      {/* Subtle Orbital Paths */}
      <mesh ref={orbit1Ref} rotation={[0.4, 0.2, 0]}>
        <torusGeometry args={[1.6, 0.012, 16, 100]} />
        <meshBasicMaterial color="#3B66FF" transparent opacity={0.35} />
      </mesh>
      <mesh ref={orbit2Ref} rotation={[-0.5, 0.6, 0.3]}>
        <torusGeometry args={[2.2, 0.01, 16, 100]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.25} />
      </mesh>

      {/* STAGE 01: DISCOVER — Small particles gathering around the star */}
      {activeStageIndex === 0 && (
        <group>
          {gatherParticles.map((pt, i) => (
            <mesh key={i} position={pt}>
              <sphereGeometry args={[0.035, 8, 8]} />
              <meshBasicMaterial color="#3B66FF" transparent opacity={0.6} />
            </mesh>
          ))}
        </group>
      )}

      {/* STAGE 02: DEFINE — Connected network nodes & lines */}
      {activeStageIndex === 1 && (
        <group>
          {networkNodes.map((pt, idx) => {
            const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pt]);
            return (
              <group key={idx}>
                <primitive
                  object={
                    new THREE.Line(
                      lineGeo,
                      new THREE.LineBasicMaterial({ color: "#8B5CF6", transparent: true, opacity: 0.5 })
                    )
                  }
                />
                <mesh position={pt}>
                  <sphereGeometry args={[0.08, 12, 12]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#8B5CF6" emissiveIntensity={0.6} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* STAGE 03: DESIGN — Floating spatial UI interface planes */}
      {activeStageIndex === 2 && (
        <group>
          <mesh position={[1.1, 0.3, 0.5]} rotation={[0.2, -0.4, 0.1]}>
            <planeGeometry args={[1.2, 0.8]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.8} side={THREE.DoubleSide} roughness={0.1} />
          </mesh>
          <mesh position={[-1.1, -0.3, 0.4]} rotation={[-0.1, 0.5, -0.1]}>
            <planeGeometry args={[1.1, 0.7]} />
            <meshStandardMaterial color="#F7F8FA" transparent opacity={0.75} side={THREE.DoubleSide} roughness={0.1} />
          </mesh>
          <mesh position={[0, -0.9, -0.5]} rotation={[-0.3, 0, 0.2]}>
            <planeGeometry args={[1.3, 0.75]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.7} side={THREE.DoubleSide} roughness={0.1} />
          </mesh>
        </group>
      )}

      {/* STAGE 04: BUILD — Complex connected technology system */}
      {activeStageIndex === 3 && (
        <group>
          {TECH_NODES.map((node) => {
            const pos = node.pos as [number, number, number];
            const v = new THREE.Vector3(...pos);
            const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), v]);
            return (
              <group key={node.name}>
                <primitive
                  object={
                    new THREE.Line(
                      lineGeo,
                      new THREE.LineBasicMaterial({ color: node.color, transparent: true, opacity: 0.6 })
                    )
                  }
                />
                <mesh position={pos}>
                  <sphereGeometry args={[0.13, 16, 16]} />
                  <meshStandardMaterial color="#FFFFFF" emissive={node.color} emissiveIntensity={0.8} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* STAGE 05: TEST — Circular scanning ring */}
      {activeStageIndex === 4 && (
        <group>
          <mesh ref={scanRingRef} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.2, 1.8, 32]} />
            <meshBasicMaterial color="#3B66FF" transparent opacity={0.45} side={THREE.DoubleSide} />
          </mesh>
          {/* Wireframe diagnostic boundary box */}
          <mesh>
            <boxGeometry args={[1.7, 1.7, 1.7]} />
            <meshBasicMaterial color="#3B66FF" wireframe transparent opacity={0.2} />
          </mesh>
        </group>
      )}

      {/* STAGE 06: LAUNCH — Trajectory orbit & bright outward beacon */}
      {activeStageIndex === 5 && (
        <group>
          <mesh rotation={[0.2, 0.3, 0]}>
            <torusGeometry args={[2.8, 0.02, 16, 100]} />
            <meshBasicMaterial color="#3B66FF" transparent opacity={0.65} />
          </mesh>
          {/* Bright traveling launch beacon */}
          <mesh ref={launchBeaconRef}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#3B66FF" emissiveIntensity={1.2} />
          </mesh>
        </group>
      )}

      {/* STAGE 07: SCALE — Full multi-system constellation */}
      {activeStageIndex === 6 && (
        <group>
          {constellationNodes.map((pos, idx) => {
            const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos]);
            return (
              <group key={idx}>
                <primitive
                  object={
                    new THREE.Line(
                      lineGeo,
                      new THREE.LineBasicMaterial({ color: idx % 2 === 0 ? "#3B66FF" : "#8B5CF6", transparent: true, opacity: 0.45 })
                    )
                  }
                />
                <mesh position={pos}>
                  <sphereGeometry args={[0.11, 14, 14]} />
                  <meshStandardMaterial
                    color="#FFFFFF"
                    emissive={idx % 2 === 0 ? "#3B66FF" : "#8B5CF6"}
                    emissiveIntensity={0.7}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
}

export function ProcessSceneFallback({ activeStageIndex }: { activeStageIndex: number }) {
  const label = STAGE_VISUAL_LABELS[activeStageIndex] || STAGE_VISUAL_LABELS[0];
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
      <svg width="220" height="220" viewBox="0 0 220 220" style={{ overflow: "visible" }}>
        <circle cx="110" cy="110" r="85" fill="none" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="110" cy="110" r="55" fill="none" stroke="#3B66FF" strokeWidth="1" opacity="0.35" />
        {/* Core Star */}
        <circle cx="110" cy="110" r="30" fill="#3B66FF" opacity="0.12" />
        <circle cx="110" cy="110" r="16" fill="#3B66FF" />
        {/* Satellite Points */}
        <circle cx="110" cy="25" r="4.5" fill="#3B66FF" />
        <circle cx="170" cy="160" r="4.5" fill="#8B5CF6" />
        <circle cx="50" cy="160" r="4.5" fill="#3B66FF" />
      </svg>
      <div style={{ marginTop: "1rem", textAlign: "center" }}>
        <div style={{ fontSize: "0.55rem", fontWeight: 800, letterSpacing: "0.2em", color: "#3B66FF" }}>
          STAGE 0{activeStageIndex + 1}
        </div>
        <div style={{ fontSize: "0.68rem", fontWeight: 600, color: "#646A76", marginTop: "0.25rem" }}>
          {label}
        </div>
      </div>
    </div>
  );
}

export default function ProcessScene({ activeStageIndex, reducedMotion = false }: ProcessSceneProps) {
  const [hasWebGL, setHasWebGL] = useState(true);
  const currentLabel = STAGE_VISUAL_LABELS[activeStageIndex] || STAGE_VISUAL_LABELS[0];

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
        minHeight: "440px",
        background: "radial-gradient(circle at 50% 50%, #FFFFFF 0%, #F8F9FB 100%)",
        border: "1px solid #E5E7EB",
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
            STAGE 0{activeStageIndex + 1}
          </span>
        </div>
        <span
          style={{
            fontSize: "0.5rem",
            fontWeight: 700,
            letterSpacing: "0.18em",
            color: "#646A76",
            textTransform: "uppercase",
          }}
        >
          {currentLabel}
        </span>
      </div>

      {/* Main 3D Canvas or Fallback */}
      <div style={{ flex: 1, position: "relative" }}>
        {hasWebGL ? (
          <Canvas
            camera={{ position: [0, 0, 5.2], fov: 45 }}
            style={{ width: "100%", height: "100%" }}
            dpr={[1, 2]}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={1.2} />
            <pointLight position={[5, 8, 5]} intensity={1.5} color="#3B66FF" />
            <pointLight position={[-5, -4, -3]} intensity={0.8} color="#8B5CF6" />
            <EvolvingStarScene activeStageIndex={activeStageIndex} reducedMotion={reducedMotion} />
          </Canvas>
        ) : (
          <ProcessSceneFallback activeStageIndex={activeStageIndex} />
        )}
      </div>

      {/* Bottom telemetry caption */}
      <div
        style={{
          position: "absolute",
          bottom: "1rem",
          left: "1.5rem",
          right: "1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(229, 231, 235, 0.6)",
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
            color: "#646A76",
            textTransform: "uppercase",
          }}
        >
          PRODUCT JOURNEY // CORE
        </span>
        <span
          style={{
            fontSize: "0.5rem",
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#3B66FF",
          }}
        >
          [ACTIVE EVOLUTION]
        </span>
      </div>
    </div>
  );
}
