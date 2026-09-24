import { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ProcessVisualizationProps {
  activeStep: number;
  reducedMotion?: boolean;
}

const STAGE_MODES = [
  { label: "SIGNAL_ACQUISITION", caption: "Scattered data clustering into unified signal" },
  { label: "SYSTEM_LATTICE", caption: "Structuring requirements into architectural grid" },
  { label: "INTERFACE_SYNTHESIS", caption: "Forming high-fidelity interactive spatial planes" },
  { label: "SUBSYSTEM_INTEGRATION", caption: "Connecting Web, Mobile, API, DB, AI, Cloud nodes" },
  { label: "DIAGNOSTIC_VERIFICATION", caption: "Full-spectrum automated verification scan" },
  { label: "ORBITAL_DEPLOYMENT", caption: "Transitioning contained system to production ecosystem" },
  { label: "ECOSYSTEM_EXPANSION", caption: "Single engine branching into multi-platform scale" },
];

const TECH_NODES_DATA = [
  { name: "WEB", pos: [1.8, 0.8, 0] },
  { name: "MOBILE", pos: [-1.8, 0.8, 0.4] },
  { name: "API", pos: [0, 1.9, -0.5] },
  { name: "DATABASE", pos: [0, -1.9, 0.5] },
  { name: "AI", pos: [1.4, -1.2, 0.8] },
  { name: "CLOUD", pos: [-1.4, -1.2, -0.8] },
];

function CentralCore({ activeStep, reducedMotion }: { activeStep: number; reducedMotion: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const scanPlaneRef = useRef<THREE.Mesh>(null);

  // Scattered points for Discover (Step 0)
  const discoverPoints = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 1.2 + Math.random() * 2.2;
      const sinPhi = Math.sin(phi);
      pts.push(new THREE.Vector3(r * sinPhi * Math.cos(theta), r * sinPhi * Math.sin(theta), r * Math.cos(phi)));
    }
    return pts;
  }, []);

  // Structured Grid points for Define (Step 1)
  const defineGrid = useMemo(() => {
    const pts = [];
    for (let x = -1.2; x <= 1.2; x += 0.8) {
      for (let y = -1.2; y <= 1.2; y += 0.8) {
        for (let z = -0.8; z <= 0.8; z += 0.8) {
          pts.push(new THREE.Vector3(x, y, z));
        }
      }
    }
    return pts;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (!reducedMotion) {
      // Pulse Core
      if (meshRef.current) {
        const pulse = 1 + Math.sin(t * 1.8) * 0.04;
        meshRef.current.scale.set(pulse, pulse, pulse);
        meshRef.current.rotation.y = t * 0.15;
      }
      if (wireRef.current) {
        wireRef.current.rotation.y = -t * 0.2;
        wireRef.current.rotation.x = t * 0.1;
      }

      // Rotate Rings
      if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.12;
      if (ring2Ref.current) ring2Ref.current.rotation.x = t * 0.15;
      if (ring3Ref.current) ring3Ref.current.rotation.y = t * 0.18;

      // Scan plane for Step 4 (Test)
      if (scanPlaneRef.current) {
        scanPlaneRef.current.position.y = Math.sin(t * 2.5) * 1.6;
      }
    }
  });

  return (
    <group>
      {/* Central Solid Core */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#3B66FF"
          emissiveIntensity={0.8}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Outer Wireframe Icosahedron */}
      <mesh ref={wireRef}>
        <icosahedronGeometry args={[0.92, 1]} />
        <meshStandardMaterial
          color="#3B66FF"
          wireframe
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Orbiting Thin Rings */}
      <mesh ref={ring1Ref} rotation={[0.4, 0.2, 0]}>
        <torusGeometry args={[1.5, 0.012, 16, 100]} />
        <meshBasicMaterial color="#3B66FF" transparent opacity={0.4} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-0.5, 0.6, 0.3]}>
        <torusGeometry args={[1.9, 0.012, 16, 100]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.35} />
      </mesh>
      <mesh ref={ring3Ref} rotation={[0.8, -0.4, 0.6]}>
        <torusGeometry args={[2.3, 0.01, 16, 100]} />
        <meshBasicMaterial color="#111216" transparent opacity={0.2} />
      </mesh>

      {/* PHASE 01: DISCOVER — Scattered nodes gathering */}
      {activeStep === 0 && (
        <group>
          {discoverPoints.map((pt, i) => (
            <mesh key={i} position={pt}>
              <sphereGeometry args={[0.035, 8, 8]} />
              <meshBasicMaterial color="#3B66FF" transparent opacity={0.65} />
            </mesh>
          ))}
        </group>
      )}

      {/* PHASE 02: DEFINE — Coordinate system lattice */}
      {activeStep === 1 && (
        <group>
          {defineGrid.map((pt, i) => (
            <mesh key={i} position={pt}>
              <boxGeometry args={[0.05, 0.05, 0.05]} />
              <meshBasicMaterial color="#8B5CF6" transparent opacity={0.7} />
            </mesh>
          ))}
        </group>
      )}

      {/* PHASE 03: DESIGN — Translucent UI planes */}
      {activeStep === 2 && (
        <group>
          <mesh position={[1.1, 0.3, 0.6]} rotation={[0.2, -0.4, 0.1]}>
            <planeGeometry args={[1.1, 0.7]} />
            <meshStandardMaterial
              color="#FFFFFF"
              transparent
              opacity={0.8}
              side={THREE.DoubleSide}
              roughness={0.1}
            />
          </mesh>
          <mesh position={[-1.1, -0.3, 0.5]} rotation={[-0.1, 0.5, -0.1]}>
            <planeGeometry args={[1.0, 0.65]} />
            <meshStandardMaterial
              color="#F7F8FA"
              transparent
              opacity={0.75}
              side={THREE.DoubleSide}
              roughness={0.1}
            />
          </mesh>
          <mesh position={[0, -0.9, -0.6]} rotation={[-0.4, 0, 0.2]}>
            <planeGeometry args={[1.2, 0.7]} />
            <meshStandardMaterial
              color="#FFFFFF"
              transparent
              opacity={0.7}
              side={THREE.DoubleSide}
              roughness={0.1}
            />
          </mesh>
        </group>
      )}

      {/* PHASE 04: BUILD — Connected Tech Satellites */}
      {activeStep === 3 && (
        <group>
          {TECH_NODES_DATA.map((node, i) => {
            const v = new THREE.Vector3(...(node.pos as [number, number, number]));
            const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), v]);
            return (
              <group key={node.name}>
                {/* Connecting Line */}
                <primitive object={new THREE.Line(
                  lineGeo,
                  new THREE.LineBasicMaterial({ color: i % 2 === 0 ? "#3B66FF" : "#8B5CF6", transparent: true, opacity: 0.6 })
                )} />
                {/* Satellite Node */}
                <mesh position={v}>
                  <sphereGeometry args={[0.13, 16, 16]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#3B66FF" emissiveIntensity={0.6} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* PHASE 05: TEST — Moving Diagnostic Scanner */}
      {activeStep === 4 && (
        <group>
          <mesh ref={scanPlaneRef} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.2, 1.8, 32]} />
            <meshBasicMaterial color="#3B66FF" transparent opacity={0.45} side={THREE.DoubleSide} />
          </mesh>
          {/* Target bounds */}
          <mesh>
            <boxGeometry args={[1.6, 1.6, 1.6]} />
            <meshBasicMaterial color="#3B66FF" wireframe transparent opacity={0.25} />
          </mesh>
        </group>
      )}

      {/* PHASE 06: LAUNCH — Expanding Orbiting Horizon */}
      {activeStep === 5 && (
        <group>
          <mesh rotation={[0.2, 0.2, 0]}>
            <torusGeometry args={[2.7, 0.02, 16, 100]} />
            <meshBasicMaterial color="#3B66FF" transparent opacity={0.6} />
          </mesh>
          <mesh rotation={[-0.3, -0.4, 0.5]}>
            <torusGeometry args={[3.1, 0.015, 16, 100]} />
            <meshBasicMaterial color="#8B5CF6" transparent opacity={0.5} />
          </mesh>
          {/* Beacon particles */}
          {[0, 1.2, 2.4, 3.6, 4.8].map((angle, i) => (
            <mesh key={i} position={[Math.cos(angle) * 2.7, Math.sin(angle) * 2.7, 0]}>
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshBasicMaterial color="#3B66FF" />
            </mesh>
          ))}
        </group>
      )}

      {/* PHASE 07: SCALE — Hierarchical Ecosystem Cluster */}
      {activeStep === 6 && (
        <group>
          {[
            [-1.9, 1.3, 0],
            [1.9, 1.3, 0],
            [-1.9, -1.3, 0],
            [1.9, -1.3, 0],
            [0, 2.1, 0],
            [0, -2.1, 0],
          ].map((pos, idx) => {
            const v = new THREE.Vector3(...(pos as [number, number, number]));
            const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), v]);
            return (
              <group key={idx}>
                <primitive object={new THREE.Line(
                  lineGeo,
                  new THREE.LineBasicMaterial({ color: "#3B66FF", transparent: true, opacity: 0.35 })
                )} />
                <mesh position={v}>
                  <sphereGeometry args={[0.12, 12, 12]} />
                  <meshStandardMaterial color="#FFFFFF" emissive="#8B5CF6" emissiveIntensity={0.5} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
}

// Fallback SVG representation for WebGL-disabled or mobile environments
export function ProcessSvgBadge({ activeStep }: { activeStep: number }) {
  const current = STAGE_MODES[activeStep] || STAGE_MODES[0];
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        boxSizing: "border-box",
      }}
    >
      <svg width="220" height="220" viewBox="0 0 220 220" style={{ overflow: "visible" }}>
        {/* Core glow */}
        <circle cx="110" cy="110" r="36" fill="#3B66FF" opacity="0.1" />
        <circle cx="110" cy="110" r="24" fill="#3B66FF" opacity="0.3" />
        <circle cx="110" cy="110" r="14" fill="#3B66FF" />

        {/* Orbiting concentric rings */}
        <circle cx="110" cy="110" r="55" fill="none" stroke="#E3E6EB" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="110" cy="110" r="80" fill="none" stroke="#3B66FF" strokeWidth="1" opacity="0.4" />
        <circle cx="110" cy="110" r="100" fill="none" stroke="#8B5CF6" strokeWidth="0.8" opacity="0.3" />

        {/* Active Stage Indicators */}
        <circle cx="110" cy="30" r="4" fill="#3B66FF" />
        <circle cx="170" cy="160" r="4" fill="#8B5CF6" />
        <circle cx="50" cy="160" r="4" fill="#3B66FF" />
      </svg>
      <div style={{ marginTop: "1.25rem", textAlign: "center" }}>
        <div style={{ fontSize: "0.55rem", fontWeight: 800, letterSpacing: "0.2em", color: "#3B66FF" }}>
          {current.label}
        </div>
        <div style={{ fontSize: "0.68rem", color: "#626875", marginTop: "0.25rem" }}>
          {current.caption}
        </div>
      </div>
    </div>
  );
}

export default function ProcessVisualization({ activeStep, reducedMotion = false }: ProcessVisualizationProps) {
  const [hasWebGL, setHasWebGL] = useState(true);
  const currentMode = STAGE_MODES[activeStep] || STAGE_MODES[0];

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
        background: "radial-gradient(circle at 50% 50%, #FFFFFF 0%, #F7F8FA 100%)",
        border: "1px solid #E3E6EB",
        borderRadius: "4px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Top HUD overlay */}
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
            SYSTEM_STAGE // 0{activeStep + 1}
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
          {currentMode.label}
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
            <CentralCore activeStep={activeStep} reducedMotion={reducedMotion} />
          </Canvas>
        ) : (
          <ProcessSvgBadge activeStep={activeStep} />
        )}
      </div>

      {/* Bottom telemetry footer */}
      <div
        style={{
          position: "absolute",
          bottom: "1rem",
          left: "1.5rem",
          right: "1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(227, 230, 235, 0.6)",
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
          {currentMode.caption}
        </span>
        <span
          style={{
            fontSize: "0.5rem",
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#3B66FF",
          }}
        >
          [ACTIVE CORE 2.0]
        </span>
      </div>
    </div>
  );
}
