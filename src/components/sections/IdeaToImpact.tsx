import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    number: "01",
    phase: "IDEA",
    tagline: "The Initial Spark",
    description:
      "Every ambitious product starts with a possibility. We distill abstract concepts into a clear, strategic product hypothesis and define measurable objectives.",
    systemStatus: "Focal Nucleus Initialized",
  },
  {
    number: "02",
    phase: "DISCOVERY",
    tagline: "Problem Space & Architecture",
    description:
      "We interrogate user workflows, stress-test technical assumptions, and map data relationships before laying the first line of code.",
    systemStatus: "Primary Nodes Connecting",
  },
  {
    number: "03",
    phase: "DESIGN",
    tagline: "Form & System Architecture",
    description:
      "Translating requirements into intuitive user journeys, high-fidelity design systems, and robust multi-tenant technical architectures.",
    systemStatus: "Lattice Structure Organized",
  },
  {
    number: "04",
    phase: "BUILD",
    tagline: "Precision Engineering",
    description:
      "Clean modular code, scalable microservices, and end-to-end implementation with high velocity, type safety, and automated test suites.",
    systemStatus: "High-Frequency System Pulse",
  },
  {
    number: "05",
    phase: "LAUNCH",
    tagline: "Production Deployment",
    description:
      "Zero-downtime infrastructure provisioning, security hardening, and seamless deployment to global cloud edge networks.",
    systemStatus: "Full Constellation Radiant",
  },
  {
    number: "06",
    phase: "SCALE",
    tagline: "Autonomous Expansion",
    description:
      "Continuous telemetry, autonomous elastic infrastructure, and iterative performance tuning as your business scales globally.",
    systemStatus: "Dynamic Orbital Expansion",
  },
];

// Base node target positions for the 6 steps
const BASE_NODES: [number, number, number][] = [
  [0.0, 1.2, 0.25],    // 0: Top (AI)
  [-1.1, 0.45, -0.2],   // 1: Upper-left (WEB)
  [1.15, 0.5, 0.2],     // 2: Upper-right (MOBILE)
  [-0.95, -0.65, -0.25],// 3: Lower-left (CLOUD)
  [0.2, -1.1, 0.25],    // 4: Bottom (SAAS)
  [1.05, -0.55, -0.15], // 5: Lower-right (AUTOMATION)
];


const PROCESS_CONNECTIONS: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 5],
  [3, 4],
  [4, 5],
  [1, 4],
];

// ── 3D PROCESS CONSTELLATION VISUAL SYSTEM ──────────────────────────────────
function Process3D({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);
  const shellRef = useRef<THREE.Mesh>(null);
  const shellMat = useRef<THREE.MeshBasicMaterial>(null);

  // 6 Node refs
  const nodeMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const nodeGlows = useRef<(THREE.Mesh | null)[]>([]);
  const nodeMaterials = useRef<THREE.MeshStandardMaterial[]>([]);
  const lineObjects = useRef<THREE.Line[]>([]);
  const lineMaterials = useRef<THREE.LineBasicMaterial[]>([]);

  // 3 Rings
  const ringMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const ringMats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);

  // Pre-build geometries
  const lines = useMemo(() => {
    return PROCESS_CONNECTIONS.map(([a, b]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(...BASE_NODES[a]),
        new THREE.Vector3(...BASE_NODES[b]),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: "#6D87A8",
        transparent: true,
        opacity: 0,
      });
      lineMaterials.current.push(mat);
      const line = new THREE.Line(geo, mat);
      lineObjects.current.push(line);
      return line;
    });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = progressRef.current; // 0 to 1 smooth scroll progress

    if (groupRef.current) {
      // Rotation drifts gently, speeding up slightly as build/launch occur
      const rotSpeed = 0.08 + p * 0.12;
      groupRef.current.rotation.y = t * rotSpeed;
      groupRef.current.rotation.x = Math.sin(t * 0.4) * 0.08;
    }

    // STEP 0 (IDEA): p = 0.0 to 0.16 -> Core pulses brightly
    // STEP 1 (DISCOVERY): p = 0.16 to 0.33 -> 2 nodes appear
    // STEP 2 (DESIGN): p = 0.33 to 0.50 -> 4 nodes form lattice
    // STEP 3 (BUILD): p = 0.50 to 0.66 -> all 6 nodes active, lines pulse
    // STEP 4 (LAUNCH): p = 0.66 to 0.83 -> entire constellation glows radiant
    // STEP 5 (SCALE): p = 0.83 to 1.0 -> constellation expands outward by 1.35x

    const scaleFactor = 1 + Math.max(0, (p - 0.75) * 1.5); // outward expansion during SCALE phase

    // Central Core
    if (coreRef.current && coreMat.current) {
      const corePulse = 1 + Math.sin(t * (2 + p * 4)) * (0.05 + p * 0.08);
      coreRef.current.scale.setScalar(corePulse * (1 + p * 0.25));
      coreMat.current.emissiveIntensity = 0.3 + p * 0.8;
    }

    if (shellRef.current && shellMat.current) {
      shellRef.current.rotation.y = -t * 0.15;
      shellRef.current.rotation.z = t * 0.08;
      shellMat.current.opacity = 0.12 + p * 0.16;
    }

    // Animate each of the 6 nodes based on current scroll progress
    BASE_NODES.forEach((basePos, i) => {
      const mesh = nodeMeshes.current[i];
      const glow = nodeGlows.current[i];
      const mat = nodeMaterials.current[i];
      if (!mesh || !mat) return;

      // When does this node wake up?
      // Node 0: p > 0.0
      // Node 1: p > 0.15
      // Node 2: p > 0.28
      // Node 3: p > 0.40
      // Node 4: p > 0.52
      // Node 5: p > 0.62
      const wakeThreshold = [0.0, 0.15, 0.28, 0.42, 0.55, 0.65][i];
      const nodeActive = THREE.MathUtils.clamp((p - wakeThreshold) / 0.12, 0, 1);

      // Node position expands during SCALE
      mesh.position.x = basePos[0] * scaleFactor;
      mesh.position.y = basePos[1] * scaleFactor;
      mesh.position.z = basePos[2] * scaleFactor;

      mat.opacity = nodeActive;
      mat.emissiveIntensity = nodeActive * (0.2 + (p > 0.65 ? 0.6 : 0));

      if (glow) {
        glow.position.copy(mesh.position);
        glow.scale.setScalar(nodeActive * (1 + Math.sin(t * 3 + i) * 0.12));
      }
    });

    // Animate connection lines
    lineMaterials.current.forEach((mat, idx) => {
      const lineThreshold = 0.18 + idx * 0.08;
      const lineActive = THREE.MathUtils.clamp((p - lineThreshold) / 0.12, 0, 1);

      // Pulse effect during BUILD phase (p between 0.5 and 0.7)
      const pulse = p > 0.5 && p < 0.7 ? 0.2 * Math.sin(t * 8 + idx) : 0;
      mat.opacity = Math.max(0, lineActive * 0.35 + pulse);
    });

    // Orbital rings opacity & size
    ringMats.current.forEach((mat) => {
      if (mat) {
        mat.opacity = 0.12 + p * 0.18;
      }
    });
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 5, 4]} intensity={1.0} color="#FFFFFF" />
      <pointLight position={[0, 0, 2]} intensity={0.8} color="#3B66FF" distance={6} />

      {/* Central Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.11, 1]} />
        <meshStandardMaterial
          ref={coreMat}
          color="#FFFFFF"
          emissive="#3B66FF"
          emissiveIntensity={0.35}
          roughness={0.15}
          metalness={0.85}
        />
      </mesh>

      {/* Outer Wireframe Shell */}
      <mesh ref={shellRef}>
        <icosahedronGeometry args={[0.18, 2]} />
        <meshBasicMaterial
          ref={shellMat}
          color="#3B66FF"
          transparent
          opacity={0.14}
          wireframe
        />
      </mesh>

      {/* 3 Rings */}
      {[0.4, 0.65, 0.95].map((r, i) => (
        <mesh
          key={i}
          ref={(el) => {
            ringMeshes.current[i] = el;
          }}
          rotation={[Math.PI / (2 + i * 0.5), i * 0.4, (i * Math.PI) / 4]}
        >
          <torusGeometry args={[r, 0.002, 8, 80]} />
          <meshBasicMaterial
            ref={(el) => {
              ringMats.current[i] = el;
            }}
            color="#7E96B0"
            transparent
            opacity={0.15}
          />
        </mesh>
      ))}

      {/* 6 Technology Nodes */}
      {BASE_NODES.map((pos, i) => (
        <group key={i}>
          {/* Node Glow */}
          <mesh
            ref={(el) => {
              nodeGlows.current[i] = el;
            }}
            position={pos}
          >
            <sphereGeometry args={[0.08, 14, 14]} />
            <meshBasicMaterial
              color="#3B66FF"
              transparent
              opacity={0.16}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Core Sphere */}
          <mesh
            ref={(el) => {
              nodeMeshes.current[i] = el;
            }}
            position={pos}
          >
            <sphereGeometry args={[0.026, 16, 16]} />
            <meshStandardMaterial
              ref={(el) => {
                if (el) nodeMaterials.current[i] = el;
              }}
              color="#FFFFFF"
              emissive="#3B66FF"
              emissiveIntensity={0.2}
              roughness={0.15}
              metalness={0.8}
              transparent
              opacity={0}
            />
          </mesh>
        </group>
      ))}

      {/* Dynamic Lines */}
      {lines.map((lineObj, i) => (
        <primitive key={i} object={lineObj} />
      ))}
    </group>
  );
}

// ── MAIN IDEA TO IMPACT SECTION ─────────────────────────────────────────────
export default function IdeaToImpact() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pinTargetRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const activeStep = STEPS[activeStepIndex];

  useEffect(() => {
    const container = containerRef.current;
    const pinTarget = pinTargetRef.current;
    if (!container || !pinTarget) return;

    // Pinning ScrollTrigger over a continuous 350vh scroll journey
    const st = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "+=320vh",
      pin: pinTarget,
      scrub: 0.5,
      anticipatePin: 1,
      onUpdate: (self) => {
        progressRef.current = self.progress;
        const newStep = Math.min(
          STEPS.length - 1,
          Math.floor(self.progress * STEPS.length)
        );
        setActiveStepIndex(newStep);
      },
    });

    return () => {
      st.kill();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="process"
      style={{
        position: "relative",
        background: "#F7F8FA",
        // Height allows generous smooth scroll storytelling
        height: "420vh",
      }}
      aria-label="Process: From Idea to Impact"
    >
      {/* Pinned Viewport Container */}
      <div
        ref={pinTargetRef}
        style={{
          width: "100%",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          position: "sticky",
          top: 0,
          overflow: "hidden",
          background: "#F7F8FA",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            width: "100%",
            height: "100%",
            display: "grid",
            gridTemplateColumns: "1fr",
            padding: "clamp(5rem, 8vh, 6rem) clamp(1.5rem, 5vw, 5.5rem)",
            boxSizing: "border-box",
            position: "relative",
          }}
          className="process-grid"
        >
          {/* Left Column: Editorial Process Step Display */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              zIndex: 10,
              maxWidth: "540px",
            }}
          >
            {/* Section Tag */}
            <div style={{ marginBottom: "1rem" }}>
              <p
                style={{
                  fontSize: "0.6rem",
                  fontWeight: 700,
                  letterSpacing: "0.24em",
                  textTransform: "uppercase",
                  color: "#3B66FF",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  margin: 0,
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    width: "20px",
                    height: "1px",
                    background: "#3B66FF",
                  }}
                />
                The Engineering Process
              </p>
            </div>

            {/* Main Section Header */}
            <h2
              style={{
                fontSize: "clamp(1.8rem, 3.8vw, 3.2rem)",
                fontWeight: 900,
                letterSpacing: "-0.03em",
                lineHeight: 0.95,
                color: "#111216",
                textTransform: "uppercase",
                margin: "0 0 clamp(1.5rem, 3vh, 2.5rem)",
              }}
            >
              FROM IDEA<br />TO IMPACT.
            </h2>

            {/* Active Step Content Card */}
            <div
              style={{
                background: "#FFFFFF",
                border: "1px solid #E4E7EC",
                borderRadius: "4px",
                padding: "clamp(1.5rem, 3vw, 2.25rem)",
                boxShadow: "0 4px 20px rgba(17, 18, 22, 0.04)",
                position: "relative",
                transition: "all 0.3s ease",
              }}
            >
              {/* Step indicator header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  marginBottom: "1rem",
                  borderBottom: "1px solid #EEF0F4",
                  paddingBottom: "0.75rem",
                }}
              >
                <span
                  style={{
                    fontSize: "clamp(2rem, 4vw, 3.2rem)",
                    fontWeight: 900,
                    letterSpacing: "-0.04em",
                    color: "#3B66FF",
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {activeStep.number}
                </span>

                <span
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 700,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "#5F6470",
                  }}
                >
                  Step {activeStepIndex + 1} of 6
                </span>
              </div>

              {/* Step Phase Title */}
              <h3
                style={{
                  fontSize: "clamp(1.4rem, 2.5vw, 1.85rem)",
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  color: "#111216",
                  margin: "0 0 0.35rem",
                  textTransform: "uppercase",
                }}
              >
                {activeStep.phase}
              </h3>

              <p
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 600,
                  color: "#3B66FF",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  margin: "0 0 0.85rem",
                }}
              >
                {activeStep.tagline}
              </p>

              <p
                style={{
                  fontSize: "clamp(0.85rem, 1.1vw, 0.95rem)",
                  lineHeight: 1.65,
                  color: "#5F6470",
                  margin: "0 0 1.25rem",
                }}
              >
                {activeStep.description}
              </p>

              {/* Status telemetry indicator */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "4px 10px",
                  background: "rgba(59, 102, 255, 0.06)",
                  border: "1px solid rgba(59, 102, 255, 0.18)",
                  borderRadius: "2px",
                }}
              >
                <span
                  style={{
                    width: "5px",
                    height: "5px",
                    borderRadius: "50%",
                    background: "#3B66FF",
                  }}
                />
                <span
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    color: "#3B66FF",
                    textTransform: "uppercase",
                  }}
                >
                  {activeStep.systemStatus}
                </span>
              </div>
            </div>

            {/* Stepper Dots Navigation */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                marginTop: "1.5rem",
              }}
            >
              {STEPS.map((s, idx) => (
                <div
                  key={s.number}
                  style={{
                    height: "3px",
                    flex: 1,
                    background: idx <= activeStepIndex ? "#3B66FF" : "#E4E7EC",
                    borderRadius: "2px",
                    transition: "background 0.3s ease",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Right Column: Interactive 3D Scroll Visualization System */}
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: "55%",
              zIndex: 5,
            }}
            className="process-canvas-col"
          >
            <Canvas
              camera={{ position: [0, 0, 4.2], fov: 45 }}
              dpr={[1, 1.5]}
              gl={{ alpha: true, antialias: true }}
              style={{ background: "transparent", width: "100%", height: "100%" }}
            >
              <Process3D progressRef={progressRef} />
            </Canvas>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .process-grid {
            display: flex !important;
            flex-direction: column !important;
            justifyContent: center !important;
          }
          .process-canvas-col {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            opacity: 0.28 !important;
            pointer-events: none !important;
          }
        }
      `}</style>
    </section>
  );
}


