import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ArrowRight } from "lucide-react";
import MagneticButton from "../ui/MagneticButton";

// ── 3D MINI CONSTELLATION FOR CTA ───────────────────────────────────────────
function MiniConstellation() {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);
  const shellRef = useRef<THREE.Mesh>(null);

  // 5 Orbiting Nodes
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lineMats = useRef<THREE.LineBasicMaterial[]>([]);

  // Node orbits config: [radius, speed, height, phaseOffset]
  const orbits = useMemo(
    () => [
      { r: 0.95, speed: 0.35, y: 0.2, phase: 0 },
      { r: 1.25, speed: 0.25, y: -0.25, phase: 1.3 },
      { r: 0.8,  speed: 0.45, y: 0.4, phase: 2.5 },
      { r: 1.4,  speed: 0.2,  y: 0.1, phase: 3.8 },
      { r: 1.1,  speed: 0.3,  y: -0.35, phase: 5.0 },
    ],
    []
  );

  // Generate connection line geometries
  const linePairs = useMemo(
    () => [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
      [0, 2],
    ],
    []
  );

  const lines = useMemo(() => {
    return linePairs.map(() => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, 0),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: "#6D87A8",
        transparent: true,
        opacity: 0.3,
      });
      lineMats.current.push(mat);
      return new THREE.Line(geo, mat);
    });
  }, [linePairs]);

  // Ambient particles
  const particlesGeo = useMemo(() => {
    const count = 75;
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 6;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.08;
      groupRef.current.rotation.x = Math.sin(t * 0.3) * 0.05;
    }

    // Central Star Pulse
    if (coreRef.current && coreMat.current) {
      const pulse = 1 + Math.sin(t * 1.8) * 0.08;
      coreRef.current.scale.setScalar(pulse);
      coreMat.current.emissiveIntensity = 0.35 + Math.sin(t * 1.8) * 0.15;
    }

    if (shellRef.current) {
      shellRef.current.rotation.y = -t * 0.12;
      shellRef.current.rotation.z = t * 0.06;
    }

    // Update node positions along orbits
    const currentPositions: THREE.Vector3[] = [];
    orbits.forEach((orb, i) => {
      const angle = t * orb.speed + orb.phase;
      const x = Math.cos(angle) * orb.r;
      const z = Math.sin(angle) * orb.r;
      const y = orb.y + Math.sin(t * 0.8 + orb.phase) * 0.1;
      const v = new THREE.Vector3(x, y, z);
      currentPositions.push(v);

      const mesh = nodeRefs.current[i];
      if (mesh) {
        mesh.position.copy(v);
      }
    });

    // Update dynamic connection lines between orbiting nodes
    linePairs.forEach(([a, b], idx) => {
      const line = lines[idx];
      const mat = lineMats.current[idx];
      if (!line || !mat) return;

      const pA = currentPositions[a];
      const pB = currentPositions[b];
      const positions = line.geometry.attributes.position.array as Float32Array;
      positions[0] = pA.x;
      positions[1] = pA.y;
      positions[2] = pA.z;
      positions[3] = pB.x;
      positions[4] = pB.y;
      positions[5] = pB.z;
      line.geometry.attributes.position.needsUpdate = true;

      // Subtle dynamic connection fade in and out
      mat.opacity = 0.15 + Math.sin(t * 1.4 + idx) * 0.18;
    });
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 3]} intensity={0.8} color="#FFFFFF" />
      <pointLight position={[0, 0, 1.5]} intensity={0.7} color="#3B66FF" distance={5} />

      {/* Central Star */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.13, 1]} />
        <meshStandardMaterial
          ref={coreMat}
          color="#FFFFFF"
          emissive="#3B66FF"
          emissiveIntensity={0.35}
          roughness={0.15}
          metalness={0.8}
        />
      </mesh>

      {/* Translucent Wireframe Shell */}
      <mesh ref={shellRef}>
        <icosahedronGeometry args={[0.22, 2]} />
        <meshBasicMaterial
          color="#3B66FF"
          transparent
          opacity={0.16}
          wireframe
        />
      </mesh>

      {/* 2 Subtle Orbital Rings */}
      <mesh rotation={[Math.PI / 2.2, 0.2, 0.4]}>
        <torusGeometry args={[0.55, 0.002, 8, 80]} />
        <meshBasicMaterial color="#7E96B0" transparent opacity={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 3.4, -0.3, 0.8]}>
        <torusGeometry args={[0.85, 0.0016, 8, 80]} />
        <meshBasicMaterial color="#7E96B0" transparent opacity={0.12} />
      </mesh>

      {/* Orbiting Technology Nodes */}
      {orbits.map((_, i) => (
        <group key={i}>
          <mesh
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[0.028, 16, 16]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#3B66FF"
              emissiveIntensity={0.3}
              roughness={0.15}
              metalness={0.8}
            />
          </mesh>
        </group>
      ))}

      {/* Connecting Dynamic Lines */}
      {lines.map((line, i) => (
        <primitive key={i} object={line} />
      ))}

      {/* Ambient Floating Points */}
      <points geometry={particlesGeo}>
        <pointsMaterial
          size={0.012}
          sizeAttenuation={true}
          color="#9CA7BA"
          transparent
          opacity={0.25}
        />
      </points>
    </group>
  );
}

// ── CTA SECTION COMPONENT ───────────────────────────────────────────────────
export default function CtaSection() {
  return (
    <section
      id="contact"
      style={{
        background: "#FFFFFF",
        padding: "clamp(6rem, 14vh, 11rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
        overflow: "hidden",
        borderTop: "1px solid #E4E7EC",
      }}
      aria-label="Start a project with New Stars"
    >
      {/* Background 3D Mini-Constellation Canvas */}
      <div
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          width: "55%",
          pointerEvents: "none",
          opacity: 0.9,
          zIndex: 1,
        }}
        className="cta-canvas-wrap"
      >
        <Canvas
          camera={{ position: [0, 0, 3.8], fov: 45 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true }}
          style={{ background: "transparent", width: "100%", height: "100%" }}
        >
          <MiniConstellation />
        </Canvas>
      </div>

      {/* Foreground Editorial Content */}
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          position: "relative",
          zIndex: 5,
        }}
      >
        <p
          style={{
            fontSize: "0.6rem",
            fontWeight: 700,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#3B66FF",
            marginBottom: "1.2rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            margin: "0 0 1.2rem 0",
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
          Start What&apos;s Next
        </p>

        <h2
          style={{
            fontSize: "clamp(2.5rem, 6.8vw, 6.2rem)",
            fontWeight: 900,
            letterSpacing: "-0.035em",
            lineHeight: 0.93,
            color: "#111216",
            textTransform: "uppercase",
            maxWidth: "750px",
            margin: "0 0 clamp(1.2rem, 2.5vh, 2rem)",
          }}
        >
          HAVE AN IDEA<br />
          WORTH BUILDING?
        </h2>

        <p
          style={{
            fontSize: "clamp(0.95rem, 1.35vw, 1.18rem)",
            lineHeight: 1.65,
            color: "#5F6470",
            maxWidth: "520px",
            margin: "0 0 clamp(2rem, 4vh, 3rem)",
          }}
        >
          Let&apos;s turn your idea into something people can use, love and grow.
        </p>

        {/* Action Buttons */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <MagneticButton
            primary
            aria-label="Start a project with New Stars"
            icon={<ArrowRight size={14} strokeWidth={2.4} />}
            onClick={() => {
              window.location.href = "mailto:hello@newstars.studio";
            }}
          >
            START A PROJECT
          </MagneticButton>

          <MagneticButton
            aria-label="Explore our work"
            onClick={() => {
              document.getElementById("what-we-build")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            EXPLORE OUR WORK
          </MagneticButton>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .cta-canvas-wrap {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            opacity: 0.35 !important;
          }
        }
      `}</style>
    </section>
  );
}
