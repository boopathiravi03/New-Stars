import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import TechnologyNode from "./TechnologyNode";

interface ConstellationProps {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile?: boolean;
  reduced?: boolean;
}

// Deterministic pseudo-random helper so renders remain pure and consistent
function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// 3D constellation layout — all labels safely inside frame
const NODES = [
  { label: "AI",         position: [ 0.18,  0.96,  0.22] as [number, number, number], orbitSpeed: 0.18, orbitOffset: 0.0 },
  { label: "WEB",        position: [-0.82,  0.34, -0.18] as [number, number, number], orbitSpeed: 0.24, orbitOffset: 1.1 },
  { label: "MOBILE",     position: [ 1.16,  0.36,  0.18] as [number, number, number], orbitSpeed: 0.19, orbitOffset: 2.2 },
  { label: "CLOUD",      position: [-0.72, -0.62, -0.22] as [number, number, number], orbitSpeed: 0.16, orbitOffset: 3.5 },
  { label: "SAAS",       position: [ 0.18, -0.94,  0.24] as [number, number, number], orbitSpeed: 0.22, orbitOffset: 4.2 },
  { label: "AUTOMATION", position: [ 1.08, -0.52, -0.15] as [number, number, number], orbitSpeed: 0.27, orbitOffset: 5.3 },
];

const LINE_PAIRS: [number, number][] = [
  [0, 1], // AI — WEB
  [0, 2], // AI — MOBILE
  [1, 3], // WEB — CLOUD
  [2, 5], // MOBILE — AUTOMATION
  [3, 4], // CLOUD — SAAS
  [4, 5], // SAAS — AUTOMATION
  [1, 4], // WEB — SAAS
];

const RINGS = [
  { r: 0.35, tube: 0.0024, rx: Math.PI / 2.2, ry: 0.15, rz: 0.35,  op: 0.26 },
  { r: 0.56, tube: 0.0019, rx: Math.PI / 3.2, ry: 0.45, rz: -0.2, op: 0.17 },
  { r: 0.80, tube: 0.0015, rx: Math.PI / 1.8, ry: -0.3, rz: 0.65,  op: 0.10 },
];

// Builds a razor-sharp 5-pointed faceted 3D star geometry
function createFacetedStarGeo(outerR: number, innerR: number, depth: number) {
  const pts = 5;
  const positions: number[] = [];
  const f = new THREE.Vector3(0, 0, depth);
  const b = new THREE.Vector3(0, 0, -depth);
  const oV: THREE.Vector3[] = [];
  const iV: THREE.Vector3[] = [];

  for (let i = 0; i < pts; i++) {
    const oa = (i * 2 * Math.PI) / pts + Math.PI / 2;
    const ia = ((i + 0.5) * 2 * Math.PI) / pts + Math.PI / 2;
    oV.push(new THREE.Vector3(Math.cos(oa) * outerR, Math.sin(oa) * outerR, 0));
    iV.push(new THREE.Vector3(Math.cos(ia) * innerR, Math.sin(ia) * innerR, 0));
  }

  const tri = (v1: THREE.Vector3, v2: THREE.Vector3, v3: THREE.Vector3) => {
    positions.push(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z);
  };

  for (let i = 0; i < pts; i++) {
    const oc = oV[i];
    const ic = iV[i];
    const ip = iV[(i - 1 + pts) % pts];
    tri(f, ip, oc);
    tri(f, oc, ic);
    tri(b, oc, ip);
    tri(b, ic, oc);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

// Builds a concentric geometric 5-pointed star outline (inspired by nested golden wireframe refs)
function createStarOutlineGeo(outerR: number, innerR: number, z = 0) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 + Math.PI / 2;
    pts.push(new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r, z));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

// Builds radial spoke lines connecting center star hub to outer technology nodes
function createSpokeLinesGeo() {
  const positions: number[] = [];
  NODES.forEach((node) => {
    positions.push(0, 0, 0, node.position[0], node.position[1], node.position[2]);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geo;
}

export default function Constellation({
  mouseRef,
  isMobile = false,
  reduced = false,
}: ConstellationProps) {
  const groupRef = useRef<THREE.Group>(null);
  const nucleusGroupRef = useRef<THREE.Group>(null);

  // Layer 1: Faceted Golden Star Core
  const coreRef = useRef<THREE.Mesh>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);

  // Layer 2: Nested Concentric Golden Wireframe Stars (Ref 1 & Ref 2)
  const wireStar1Ref = useRef<THREE.Line>(null);
  const wireStar2Ref = useRef<THREE.Line>(null);
  const wireStar3Ref = useRef<THREE.Line>(null);
  const wireMat1 = useRef<THREE.LineBasicMaterial>(null);
  const wireMat2 = useRef<THREE.LineBasicMaterial>(null);
  const wireMat3 = useRef<THREE.LineBasicMaterial>(null);

  // Layer 3: Translucent Energy Shell & Edge Wireframe
  const shellRef = useRef<THREE.Mesh>(null);
  const shellMat = useRef<THREE.MeshBasicMaterial>(null);

  // Layer 4: Thin Orbital Rings
  const ringMats = useRef<(THREE.MeshBasicMaterial | null)[]>([null, null, null]);
  const ringMeshes = useRef<(THREE.Mesh | null)[]>([null, null, null]);

  // Layer 5: Dual Particle Swarm (Champagne Gold + White-Gold)
  const swarmRef = useRef<THREE.Points>(null);
  const swarmMat = useRef<THREE.PointsMaterial>(null);
  const outerDustRef = useRef<THREE.Points>(null);
  const outerDustMat = useRef<THREE.PointsMaterial>(null);

  // Layer 6: Soft Multi-layer Golden Glow + Moving Specular Sweep Light
  const glowARef = useRef<THREE.Mesh>(null);
  const glowAMat = useRef<THREE.MeshBasicMaterial>(null);
  const glowBMat = useRef<THREE.MeshBasicMaterial>(null);
  const sweepLightRef = useRef<THREE.PointLight>(null);

  // Layer 7: Travelling Light Pulses along Network Edges & Spokes
  const edgePulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const spokePulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const spokeLineMat = useRef<THREE.LineBasicMaterial>(null);

  const lineMatsRef = useRef<THREE.LineBasicMaterial[]>([]);
  const nodeProgress = useRef(0);
  const anim = useRef({ core: 0, wire: 0, rings: 0, lines: 0, nodes: 0, swarm: 0 });

  // Geometries (pure, memoized once)
  const starCoreGeo = useMemo(() => createFacetedStarGeo(0.185, 0.072, 0.068), []);
  const wireStarEdgesGeo = useMemo(() => new THREE.EdgesGeometry(starCoreGeo), [starCoreGeo]);
  const wireRing1Geo = useMemo(() => createStarOutlineGeo(0.28, 0.115, 0), []);
  const wireRing2Geo = useMemo(() => createStarOutlineGeo(0.41, 0.168, -0.02), []);
  const wireRing3Geo = useMemo(() => createStarOutlineGeo(0.56, 0.228, -0.04), []);
  const spokeGeo = useMemo(() => createSpokeLinesGeo(), []);

  // Pre-build line objects without mutating refs during render
  const edgeLines = useMemo(() => {
    return LINE_PAIRS.map(([a, b]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(...NODES[a].position),
        new THREE.Vector3(...NODES[b].position),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: "#9C8159",
        transparent: true,
        opacity: 0,
      });
      return { line: new THREE.Line(geo, mat), mat };
    });
  }, []);

  useEffect(() => {
    lineMatsRef.current = edgeLines.map((e) => e.mat);
  }, [edgeLines]);

  // Inner champagne-gold particle swarm around the central star
  const swarmGeo = useMemo(() => {
    const count = 48;
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = seeded(i * 3 + 1);
      const v = seeded(i * 3 + 2);
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 0.24 + seeded(i * 3 + 3) * 0.34;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  // Outer sparse drifting orbital dust particles
  const outerDustGeo = useMemo(() => {
    const count = 32;
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = seeded(i * 5 + 11) * Math.PI * 2;
      const r = 0.72 + seeded(i * 5 + 12) * 0.85;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = Math.sin(angle) * r * 0.82;
      pos[i * 3 + 2] = (seeded(i * 5 + 13) - 0.5) * 0.65;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  // Choreographed formation sequence (Phase 1 -> Phase 2 -> Idle)
  useEffect(() => {
    const a = anim.current;
    if (reduced) {
      a.core = 1;
      a.wire = 1;
      a.rings = 1;
      a.lines = 1;
      a.nodes = 1;
      a.swarm = 1;
      return;
    }
    const tl = gsap.timeline();
    tl.to(a, { core: 1, duration: 1.05, delay: 0.2, ease: "power2.out" }, 0)
      .to(a, { wire: 1, duration: 1.2, delay: 0.45, ease: "power3.out" }, 0)
      .to(a, { rings: 1, duration: 0.95, delay: 0.65, ease: "power2.out" }, 0)
      .to(a, { swarm: 1, duration: 1.1, delay: 0.8, ease: "power2.out" }, 0)
      .to(a, { lines: 1, duration: 0.9, delay: 1.05, ease: "power2.out" }, 0)
      .to(a, { nodes: 1, duration: 0.9, delay: 1.35, ease: "power2.out" }, 0);
    return () => {
      tl.kill();
    };
  }, [reduced]);

  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpA = useMemo(() => new THREE.Vector3(), []);
  const tmpB = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const a = anim.current;
    nodeProgress.current = a.nodes;

    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;

    // Gentle pointer parallax on the entire constellation
    if (groupRef.current && !reduced) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        mx * 0.09,
        0.03
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -my * 0.065,
        0.03
      );
    }

    if (nucleusGroupRef.current && !reduced) {
      nucleusGroupRef.current.position.x = THREE.MathUtils.lerp(
        nucleusGroupRef.current.position.x,
        mx * 0.035,
        0.05
      );
      nucleusGroupRef.current.position.y = THREE.MathUtils.lerp(
        nucleusGroupRef.current.position.y,
        -my * 0.03,
        0.05
      );
    }

    // 1. Central Faceted Star: slow elegant 3D rotation + breathing illumination
    if (coreRef.current) {
      coreRef.current.rotation.y = reduced ? 0.15 : t * 0.24;
      coreRef.current.rotation.x = reduced ? 0.08 : Math.sin(t * 0.45) * 0.11;
      coreRef.current.rotation.z = reduced ? 0 : Math.cos(t * 0.3) * 0.04;
      const starScale = (0.72 + a.core * 0.28) * (reduced ? 1 : 1 + Math.sin(t * 1.15) * 0.03);
      coreRef.current.scale.setScalar(starScale);
    }
    if (coreMat.current) {
      coreMat.current.opacity = a.core;
      coreMat.current.emissiveIntensity = a.core * (0.38 + Math.sin(t * 1.4) * 0.12);
    }

    // 2. Nested Concentric Golden Wireframe Stars (staggered breathing + slow counter-rotation)
    const animateWireStar = (
      obj: THREE.Object3D | null,
      mat: THREE.LineBasicMaterial | null,
      speed: number,
      baseOp: number,
      phase: number
    ) => {
      if (!obj || !mat) return;
      if (!reduced) {
        obj.rotation.z = t * speed + Math.sin(t * 0.35 + phase) * 0.05;
        obj.rotation.y = Math.sin(t * 0.4 + phase) * 0.16;
        obj.rotation.x = Math.cos(t * 0.3 + phase) * 0.08;
        const s = (0.78 + a.wire * 0.22) * (1 + Math.sin(t * 0.9 + phase) * 0.035);
        obj.scale.setScalar(s);
      }
      mat.opacity = a.wire * (baseOp + Math.sin(t * 1.2 + phase) * 0.06);
    };
    animateWireStar(wireStar1Ref.current, wireMat1.current, 0.05, 0.48, 0);
    animateWireStar(wireStar2Ref.current, wireMat2.current, -0.035, 0.32, 1.4);
    animateWireStar(wireStar3Ref.current, wireMat3.current, 0.02, 0.2, 2.8);

    // 3. Energy Wireframe Shell
    if (shellRef.current) {
      shellRef.current.rotation.y = reduced ? 0 : -t * 0.09;
      shellRef.current.rotation.z = reduced ? 0 : t * 0.05;
      shellRef.current.scale.setScalar(1 + Math.sin(t * 0.8) * 0.035);
    }
    if (shellMat.current) {
      shellMat.current.opacity = a.core * 0.15;
    }

    // 4. Orbital Rings with subtle gentle drift
    ringMats.current.forEach((mat, i) => {
      if (mat) mat.opacity = a.rings * RINGS[i].op;
    });
    ringMeshes.current.forEach((mesh, i) => {
      if (mesh && !reduced) {
        mesh.rotation.z = RINGS[i].rz + t * (i % 2 === 0 ? 0.04 : -0.028);
      }
    });

    // 5. Dual Particle Swarms
    if (swarmRef.current && !reduced) {
      swarmRef.current.rotation.y = t * 0.11;
      swarmRef.current.rotation.z = t * 0.035;
    }
    if (swarmMat.current) {
      swarmMat.current.opacity = a.swarm * (0.48 + Math.sin(t * 1.1) * 0.08);
    }
    if (outerDustRef.current && !reduced) {
      outerDustRef.current.rotation.z = -t * 0.025;
      outerDustRef.current.rotation.y = Math.sin(t * 0.2) * 0.08;
    }
    if (outerDustMat.current) {
      outerDustMat.current.opacity = a.swarm * 0.28;
    }

    // 6. Soft Multi-layer Golden Glow + Moving Reflection Light
    if (glowARef.current) {
      glowARef.current.scale.setScalar(1 + Math.sin(t * 0.65) * 0.05);
    }
    if (glowAMat.current) {
      glowAMat.current.opacity = a.core * 0.11;
    }
    if (glowBMat.current) {
      glowBMat.current.opacity = a.core * 0.055;
    }
    if (sweepLightRef.current && !reduced) {
      sweepLightRef.current.position.x = Math.sin(t * 0.75) * 2.1;
      sweepLightRef.current.position.y = Math.cos(t * 0.55) * 1.4;
      sweepLightRef.current.intensity = 0.9 + Math.sin(t * 1.6) * 0.3;
    }

    // 7. Outer Network Lines + Travelling Golden Pulses
    lineMatsRef.current.forEach((mat, idx) => {
      const pulseFlash = Math.pow(Math.max(0, Math.sin(t * 1.1 + idx * 0.9)), 6) * 0.18;
      mat.opacity = a.lines * (0.28 + pulseFlash);
    });
    if (spokeLineMat.current) {
      spokeLineMat.current.opacity = a.lines * 0.14;
    }

    if (!reduced) {
      // Pulses travelling along outer edges
      LINE_PAIRS.forEach(([idxA, idxB], i) => {
        const mesh = edgePulseRefs.current[i];
        if (!mesh) return;
        const speed = 0.26 + (i % 3) * 0.06;
        const u = (t * speed + i * 0.37) % 1;
        tmpA.set(...NODES[idxA].position);
        tmpB.set(...NODES[idxB].position);
        tmpVec.lerpVectors(tmpA, tmpB, u);
        mesh.position.copy(tmpVec);
        const fade = Math.sin(u * Math.PI);
        mesh.scale.setScalar(0.65 + fade * 0.85);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = a.lines * fade * 0.85;
      });

      // Pulses travelling radially from central star to each technology node
      NODES.forEach((node, i) => {
        const mesh = spokePulseRefs.current[i];
        if (!mesh) return;
        const u = (t * 0.22 + i * 0.19) % 1;
        tmpA.set(0, 0, 0);
        tmpB.set(...node.position);
        tmpVec.lerpVectors(tmpA, tmpB, u);
        mesh.position.copy(tmpVec);
        const fade = Math.sin(u * Math.PI);
        mesh.scale.setScalar(0.55 + fade * 0.8);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = a.lines * fade * 0.78;
      });
    }
  });

  const visibleNodes = isMobile ? NODES.slice(0, 4) : NODES;

  return (
    <group ref={groupRef}>
      {/* Warm balanced studio lighting */}
      <ambientLight intensity={0.85} />
      <directionalLight position={[3, 5, 4]} intensity={1.05} color="#FBF7EF" />
      <pointLight position={[0, 0, 2]} intensity={0.95} color="#BE6C11" distance={5.5} />
      <pointLight ref={sweepLightRef} position={[1.8, 1, 1.4]} intensity={0.9} color="#E6C992" distance={6} />

      {/* CENTRAL GOLDEN STAR NUCLEUS */}
      <group ref={nucleusGroupRef}>
        {/* Layer 1: Faceted Metallic 5-Pointed Star Core */}
        <mesh ref={coreRef} geometry={starCoreGeo}>
          <meshStandardMaterial
            ref={coreMat}
            color="#E6C992"
            emissive="#BE6C11"
            emissiveIntensity={0.4}
            roughness={0.14}
            metalness={0.95}
            flatShading
            transparent
            opacity={0}
          />
          {/* Crisp metallic edge highlights along star facets */}
          <lineSegments geometry={wireStarEdgesGeo}>
            <lineBasicMaterial color="#FFF3D6" transparent opacity={0.55} />
          </lineSegments>
        </mesh>

        {/* Layer 2: Nested Concentric Golden Wireframe Star Rings */}
        <primitive
          ref={wireStar1Ref}
          object={useMemo(() => {
            const mat = new THREE.LineBasicMaterial({ color: "#BE6C11", transparent: true, opacity: 0 });
            const line = new THREE.Line(wireRing1Geo, mat);
            return line;
          }, [wireRing1Geo])}
          onUpdate={(self: THREE.Line) => {
            wireMat1.current = self.material as THREE.LineBasicMaterial;
          }}
        />
        <primitive
          ref={wireStar2Ref}
          object={useMemo(() => {
            const mat = new THREE.LineBasicMaterial({ color: "#CFAC7F", transparent: true, opacity: 0 });
            return new THREE.Line(wireRing2Geo, mat);
          }, [wireRing2Geo])}
          onUpdate={(self: THREE.Line) => {
            wireMat2.current = self.material as THREE.LineBasicMaterial;
          }}
        />
        <primitive
          ref={wireStar3Ref}
          object={useMemo(() => {
            const mat = new THREE.LineBasicMaterial({ color: "#9C8159", transparent: true, opacity: 0 });
            return new THREE.Line(wireRing3Geo, mat);
          }, [wireRing3Geo])}
          onUpdate={(self: THREE.Line) => {
            wireMat3.current = self.material as THREE.LineBasicMaterial;
          }}
        />

        {/* Layer 3: Translucent Energy Wireframe Shell */}
        <mesh ref={shellRef}>
          <icosahedronGeometry args={[0.24, 1]} />
          <meshBasicMaterial
            ref={shellMat}
            color="#BE6C11"
            transparent
            opacity={0}
            wireframe
            depthWrite={false}
          />
        </mesh>

        {/* Layer 4: Thin Orbital Rings */}
        {RINGS.map((ring, i) => (
          <mesh
            key={i}
            ref={(el) => {
              ringMeshes.current[i] = el;
            }}
            rotation={[ring.rx, ring.ry, ring.rz]}
          >
            <torusGeometry args={[ring.r, ring.tube, 8, 90]} />
            <meshBasicMaterial
              ref={(el) => {
                ringMats.current[i] = el;
              }}
              color="#B5986D"
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* Layer 5: Inner Champagne-Gold Particle Swarm */}
        <points ref={swarmRef} geometry={swarmGeo}>
          <pointsMaterial
            ref={swarmMat}
            size={0.018}
            sizeAttenuation
            color="#BE6C11"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </points>

        {/* Layer 6: Soft Radial Golden Light Fields */}
        <mesh ref={glowARef} position={[0, 0, -0.1]}>
          <circleGeometry args={[0.52, 48]} />
          <meshBasicMaterial
            ref={glowAMat}
            color="#CFAC7F"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0, -0.16]}>
          <circleGeometry args={[0.92, 48]} />
          <meshBasicMaterial
            ref={glowBMat}
            color="#BE6C11"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Outer Drifting Dust Particles */}
      <points ref={outerDustRef} geometry={outerDustGeo}>
        <pointsMaterial
          ref={outerDustMat}
          size={0.013}
          sizeAttenuation
          color="#CFAC7F"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>

      {/* Faint Radial Spoke Connections (Central Star -> Outer Nodes) */}
      <lineSegments geometry={spokeGeo}>
        <lineBasicMaterial ref={spokeLineMat} color="#B5986D" transparent opacity={0} />
      </lineSegments>

      {/* Outer Network Connection Lines */}
      {edgeLines.map((item, i) => (
        <primitive key={i} object={item.line} />
      ))}

      {/* Travelling Golden Light Pulses along Outer Network Edges */}
      {LINE_PAIRS.map((_, i) => (
        <mesh
          key={`ep-${i}`}
          ref={(el) => {
            edgePulseRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.02, 12, 12]} />
          <meshBasicMaterial color="#BE6C11" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}

      {/* Travelling Golden Light Pulses along Radial Spokes */}
      {NODES.map((_, i) => (
        <mesh
          key={`sp-${i}`}
          ref={(el) => {
            spokePulseRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.017, 10, 10]} />
          <meshBasicMaterial color="#E6C992" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}

      {/* Technology Nodes with Distinct Coordinated Animations */}
      {visibleNodes.map((node) => (
        <TechnologyNode
          key={node.label}
          position={node.position}
          label={node.label}
          orbitSpeed={node.orbitSpeed}
          orbitOffset={node.orbitOffset}
          progress={nodeProgress}
          mouseRef={mouseRef}
        />
      ))}
    </group>
  );
}
