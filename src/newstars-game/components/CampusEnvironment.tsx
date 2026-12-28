import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

interface BuildingSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  body: string;
  trim: string;
  windowColor: string;
  style: "glass" | "modern" | "brick" | "tower";
  hasRoofGarden?: boolean;
  hasHelipad?: boolean;
  hasAntenna?: boolean;
}

const CAMPUS_BUILDINGS: BuildingSpec[] = [
  // North skyline (across north boulevard z = -22.5)
  { x: -31, z: -32, w: 9, d: 8, h: 16, body: "#8B5E48", trim: "#D6C3B3", windowColor: "#FDE68A", style: "brick", hasRoofGarden: true },
  { x: -18, z: -33, w: 10, d: 7, h: 22, body: "#3B6C96", trim: "#CBD5E1", windowColor: "#E0F2FE", style: "glass", hasAntenna: true },
  { x: -4, z: -34, w: 9, d: 9, h: 26, body: "#334155", trim: "#F8FAFC", windowColor: "#FEF08A", style: "tower", hasHelipad: true, hasAntenna: true },
  { x: 10, z: -33, w: 11, d: 7, h: 19, body: "#CBD5E1", trim: "#475569", windowColor: "#BAE6FD", style: "modern", hasRoofGarden: true },
  { x: 24, z: -32, w: 9, d: 8, h: 15, body: "#C9A67D", trim: "#574333", windowColor: "#FEF3C7", style: "brick" },
  { x: 35, z: -31, w: 8, d: 9, h: 21, body: "#2F6E72", trim: "#E2E8F0", windowColor: "#CCFBF1", style: "glass", hasAntenna: true },

  // West campus block (across west avenue x = -22.5)
  { x: -33, z: -17, w: 8, d: 10, h: 14, body: "#B88464", trim: "#EDE4DA", windowColor: "#FEF3C7", style: "brick", hasRoofGarden: true },
  { x: -34, z: -3, w: 9, d: 11, h: 20, body: "#3E6B8F", trim: "#E2E8F0", windowColor: "#E0F2FE", style: "glass", hasAntenna: true },
  { x: -33, z: 12, w: 8, d: 10, h: 15, body: "#D1D5DB", trim: "#374151", windowColor: "#FDE68A", style: "modern", hasRoofGarden: true },
  { x: -34, z: 26, w: 9, d: 10, h: 12, body: "#A66A52", trim: "#F3E8E2", windowColor: "#FEF08A", style: "brick" },

  // East campus block (across east avenue x = 22.5)
  { x: 33, z: -17, w: 8, d: 10, h: 17, body: "#34707C", trim: "#F1F5F9", windowColor: "#CFFAFE", style: "glass", hasRoofGarden: true },
  { x: 34, z: -2, w: 9, d: 11, h: 23, body: "#4A5568", trim: "#FBBF24", windowColor: "#FEF3C7", style: "tower", hasAntenna: true },
  { x: 33, z: 13, w: 8, d: 10, h: 15, body: "#DCE3EC", trim: "#0F766E", windowColor: "#BAE6FD", style: "modern", hasRoofGarden: true },
  { x: 34, z: 27, w: 9, d: 10, h: 12, body: "#C2956E", trim: "#4A3728", windowColor: "#FDE68A", style: "brick" },

  // South skyline (across south boulevard z = 30.5 — set back for clear camera sightlines)
  { x: -24, z: 45, w: 10, d: 8, h: 13, body: "#9E6A4E", trim: "#EFE5DC", windowColor: "#FEF3C7", style: "brick", hasRoofGarden: true },
  { x: -10, z: 46, w: 11, d: 7, h: 15, body: "#35648C", trim: "#E2E8F0", windowColor: "#E0F2FE", style: "glass", hasAntenna: true },
  { x: 4, z: 45, w: 9, d: 8, h: 14, body: "#CBD5E1", trim: "#334155", windowColor: "#FEF08A", style: "modern", hasRoofGarden: true },
  { x: 18, z: 46, w: 10, d: 8, h: 16, body: "#2D6A6A", trim: "#E2E8F0", windowColor: "#CCFBF1", style: "tower", hasAntenna: true },
  { x: 31, z: 45, w: 8, d: 8, h: 12, body: "#B98D68", trim: "#4B3B2E", windowColor: "#FEF3C7", style: "brick" },
];

type TreeVariant = "oak" | "pine" | "blossom" | "autumn";

interface TreeSpec {
  x: number;
  z: number;
  scale: number;
  variant: TreeVariant;
}

const TREE_SPECS: TreeSpec[] = [
  // Sidewalks flanking HQ compound (outside playable bounds)
  { x: -8.2, z: -19.8, scale: 1.05, variant: "blossom" },
  { x: 8.2, z: -19.8, scale: 1.0, variant: "blossom" },
  { x: -15.5, z: -19.8, scale: 1.15, variant: "oak" },
  { x: 15.5, z: -19.8, scale: 1.1, variant: "autumn" },

  { x: -20.1, z: -15.0, scale: 1.0, variant: "oak" },
  { x: -20.1, z: -4.2, scale: 0.95, variant: "pine" },
  { x: -20.1, z: 7.2, scale: 1.08, variant: "oak" },
  { x: -20.1, z: 19.2, scale: 1.0, variant: "autumn" },
  { x: -20.1, z: 24.5, scale: 0.92, variant: "pine" },

  { x: 20.1, z: -15.0, scale: 1.05, variant: "pine" },
  { x: 20.1, z: -4.2, scale: 1.0, variant: "oak" },
  { x: 20.1, z: 7.2, scale: 0.95, variant: "blossom" },
  { x: 20.1, z: 19.2, scale: 1.08, variant: "oak" },
  { x: 20.1, z: 24.5, scale: 0.96, variant: "autumn" },

  { x: -16.5, z: 27.8, scale: 1.1, variant: "oak" },
  { x: -8.5, z: 27.8, scale: 0.95, variant: "blossom" },
  { x: 8.5, z: 27.8, scale: 0.98, variant: "pine" },
  { x: 16.5, z: 27.8, scale: 1.12, variant: "autumn" },

  // Outer park lawns lining the city streets
  { x: -26.8, z: -26.2, scale: 1.25, variant: "oak" },
  { x: -11.5, z: -26.8, scale: 1.15, variant: "pine" },
  { x: 16.8, z: -26.8, scale: 1.2, variant: "oak" },
  { x: 27.2, z: -26.2, scale: 1.18, variant: "autumn" },
  { x: -26.8, z: 34.8, scale: 1.22, variant: "oak" },
  { x: -3.5, z: 34.8, scale: 1.12, variant: "blossom" },
  { x: 12.2, z: 34.8, scale: 1.2, variant: "pine" },
  { x: 27.2, z: 34.8, scale: 1.15, variant: "autumn" },
  { x: -27.2, z: -10.5, scale: 1.15, variant: "oak" },
  { x: -27.2, z: 4.5, scale: 1.1, variant: "pine" },
  { x: -27.2, z: 19.5, scale: 1.12, variant: "autumn" },
  { x: 27.2, z: -10.5, scale: 1.15, variant: "oak" },
  { x: 27.2, z: 5.5, scale: 1.18, variant: "blossom" },
  { x: 27.2, z: 20.5, scale: 1.1, variant: "pine" },
];

const LAMP_POSITIONS: [number, number][] = [
  [-19.8, -19.8], [-11.5, -19.8], [-4.8, -19.8], [4.8, -19.8], [11.5, -19.8], [19.8, -19.8],
  [-20.1, -8.0], [20.1, -8.0],
  [-20.1, 4.0], [20.1, 4.0],
  [-20.1, 16.0], [20.1, 16.0],
  [-19.8, 27.8], [-4.5, 27.8], [4.5, 27.8], [19.8, 27.8],
];

const BENCH_SPECS: [number, number, number][] = [
  [-12.8, -19.7, 0], [12.8, -19.7, 0],
  [-12.8, 27.7, Math.PI], [12.8, 27.7, Math.PI],
  [-20.0, -1.0, Math.PI / 2], [20.0, -1.0, -Math.PI / 2],
];

const FLOWER_BED_SPECS: [number, number, string[]][] = [
  [-5.6, -19.8, ["#EC4899", "#F59E0B", "#F43F5E"]],
  [5.6, -19.8, ["#A855F7", "#FBBF24", "#EC4899"]],
  [-20.1, -11.4, ["#F59E0B", "#EF4444", "#FACC15"]],
  [20.1, -11.4, ["#38BDF8", "#A855F7", "#F472B6"]],
  [-20.1, 13.0, ["#F43F5E", "#FBBF24", "#FB7185"]],
  [20.1, 13.0, ["#EC4899", "#C084FC", "#FDE047"]],
];

interface VehicleSpec {
  id: number;
  color: string;
  axis: "x" | "z";
  fixed: number;
  dir: 1 | -1;
  speed: number;
  offset: number;
  isVan?: boolean;
}

const VEHICLES: VehicleSpec[] = [
  // North boulevard (z = -22.5, 2 lanes)
  { id: 0, color: "#EF4444", axis: "x", fixed: -21.3, dir: 1, speed: 6.8, offset: -12 },
  { id: 1, color: "#F8FAFC", axis: "x", fixed: -21.3, dir: 1, speed: 5.5, offset: 14, isVan: true },
  { id: 2, color: "#3B82F6", axis: "x", fixed: -23.7, dir: -1, speed: 7.4, offset: 20 },
  { id: 3, color: "#F59E0B", axis: "x", fixed: -23.7, dir: -1, speed: 6.2, offset: -8 },
  // South boulevard (z = 30.5, 2 lanes)
  { id: 4, color: "#10B981", axis: "x", fixed: 31.7, dir: 1, speed: 6.5, offset: -16 },
  { id: 5, color: "#A855F7", axis: "x", fixed: 29.3, dir: -1, speed: 7.2, offset: 12 },
  { id: 6, color: "#E2E8F0", axis: "x", fixed: 29.3, dir: -1, speed: 5.8, offset: -20, isVan: true },
  // West avenue (x = -22.5)
  { id: 7, color: "#0EA5E9", axis: "z", fixed: -21.4, dir: -1, speed: 6.4, offset: 12 },
  { id: 8, color: "#F97316", axis: "z", fixed: -23.6, dir: 1, speed: 6.9, offset: -8 },
  // East avenue (x = 22.5)
  { id: 9, color: "#EC4899", axis: "z", fixed: 23.6, dir: -1, speed: 7.1, offset: -10 },
  { id: 10, color: "#22C55E", axis: "z", fixed: 21.4, dir: 1, speed: 5.9, offset: 16, isVan: true },
];

function RealisticTree({ spec, idx }: { spec: TreeSpec; idx: number }) {
  const crownRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!crownRef.current) return;
    const t = clock.getElapsedTime();
    crownRef.current.rotation.z = Math.sin(t * 1.15 + idx * 0.9) * 0.032;
    crownRef.current.rotation.x = Math.cos(t * 0.9 + idx * 0.7) * 0.022;
  });

  const s = spec.scale;
  const palettes: Record<TreeVariant, [string, string, string]> = {
    oak: ["#15803D", "#22C55E", "#166534"],
    pine: ["#14532D", "#166534", "#065F46"],
    blossom: ["#F472B6", "#FBCFE8", "#DB2777"],
    autumn: ["#EA580C", "#F59E0B", "#DC2626"],
  };
  const [c1, c2, c3] = palettes[spec.variant];

  return (
    <group position={[spec.x, 0, spec.z]} scale={s}>
      {/* Stone planter / soil ring */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.58, 0.64, 0.16, 12]} />
        <meshStandardMaterial color="#9CA3AF" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.165, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.5, 12]} />
        <meshStandardMaterial color="#3E2B1E" roughness={0.95} />
      </mesh>

      {/* Tapered natural wood trunk with slight root flare */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.14, 0.21, 0.34, 8]} />
        <meshStandardMaterial color="#5C3D2E" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[0.09, 0.14, 1.35, 8]} />
        <meshStandardMaterial color="#6B442E" roughness={0.9} />
      </mesh>

      {/* Swaying layered foliage canopy */}
      <group ref={crownRef} position={[0, 1.45, 0]}>
        {spec.variant === "pine" ? (
          <>
            <mesh position={[0, 0.2, 0]}>
              <coneGeometry args={[0.92, 1.2, 9]} />
              <meshStandardMaterial color={c1} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.85, 0]}>
              <coneGeometry args={[0.72, 1.05, 9]} />
              <meshStandardMaterial color={c2} roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.42, 0]}>
              <coneGeometry args={[0.48, 0.85, 9]} />
              <meshStandardMaterial color={c3} roughness={0.78} />
            </mesh>
          </>
        ) : (
          <>
            <mesh position={[0, 0.52, 0]}>
              <sphereGeometry args={[0.74, 12, 12]} />
              <meshStandardMaterial color={c1} roughness={0.8} />
            </mesh>
            <mesh position={[-0.46, 0.28, 0.22]}>
              <sphereGeometry args={[0.5, 10, 10]} />
              <meshStandardMaterial color={c2} roughness={0.78} />
            </mesh>
            <mesh position={[0.44, 0.34, -0.18]}>
              <sphereGeometry args={[0.52, 10, 10]} />
              <meshStandardMaterial color={c3} roughness={0.82} />
            </mesh>
            <mesh position={[0.12, 0.82, 0.24]}>
              <sphereGeometry args={[0.46, 10, 10]} />
              <meshStandardMaterial color={c2} roughness={0.76} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

function FlowerBed({ x, z, colors }: { x: number; z: number; colors: string[] }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[2.0, 0.28, 0.85]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.29, 0]}>
        <boxGeometry args={[1.82, 0.05, 0.68]} />
        <meshStandardMaterial color="#422B1E" roughness={0.95} />
      </mesh>
      {/* Low green bush cushion */}
      {[-0.62, 0, 0.62].map((ox, i) => (
        <mesh key={`b-${i}`} position={[ox, 0.42, 0]}>
          <sphereGeometry args={[0.24, 8, 8]} />
          <meshStandardMaterial color={i === 1 ? "#15803D" : "#16A34A"} roughness={0.84} />
        </mesh>
      ))}
      {/* Colorful flower clusters */}
      {[
        [-0.72, 0.56, 0.12], [-0.45, 0.58, -0.12], [-0.14, 0.62, 0.08],
        [0.14, 0.58, -0.1], [0.46, 0.6, 0.11], [0.72, 0.55, -0.09],
      ].map(([fx, fy, fz], i) => (
        <mesh key={`f-${i}`} position={[fx, fy, fz]}>
          <sphereGeometry args={[0.09, 7, 7]} />
          <meshStandardMaterial color={colors[i % colors.length]} roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function ParkBench({ x, z, rotY }: { x: number; z: number; rotY: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {/* Wooden seat & backrest slats */}
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[1.5, 0.08, 0.46]} />
        <meshStandardMaterial color="#9A5B2F" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.66, -0.2]} rotation={[0.16, 0, 0]}>
        <boxGeometry args={[1.5, 0.36, 0.07]} />
        <meshStandardMaterial color="#8A4F27" roughness={0.84} />
      </mesh>
      {/* Iron legs */}
      <mesh position={[-0.6, 0.18, 0]}>
        <boxGeometry args={[0.08, 0.36, 0.42]} />
        <meshStandardMaterial color="#1F2937" metalness={0.65} roughness={0.4} />
      </mesh>
      <mesh position={[0.6, 0.18, 0]}>
        <boxGeometry args={[0.08, 0.36, 0.42]} />
        <meshStandardMaterial color="#1F2937" metalness={0.65} roughness={0.4} />
      </mesh>
    </group>
  );
}

function CourtyardFountain({ x, z }: { x: number; z: number }) {
  const waterRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (waterRef.current) {
      const s = 0.92 + Math.sin(clock.getElapsedTime() * 3.5) * 0.08;
      waterRef.current.scale.set(s, 1 + Math.sin(clock.getElapsedTime() * 5) * 0.12, s);
    }
  });
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[1.7, 1.9, 0.44, 24]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.46, 24]} />
        <meshStandardMaterial color="#0EA5E9" emissive="#38BDF8" emissiveIntensity={0.28} roughness={0.18} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.28, 0.42, 0.9, 14]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.65} />
      </mesh>
      <mesh ref={waterRef} position={[0, 1.35, 0]}>
        <coneGeometry args={[0.42, 0.75, 12]} />
        <meshStandardMaterial color="#BAE6FD" emissive="#7DD3FC" emissiveIntensity={0.45} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function MovingVehicle({ v }: { v: VehicleSpec }) {
  const ref = useRef<THREE.Group>(null);
  const span = 58;
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const pos = ((((t * v.speed * v.dir + v.offset + span / 2) % span) + span) % span) - span / 2;
    if (v.axis === "x") {
      ref.current.position.set(pos, 0, v.fixed);
      ref.current.rotation.y = v.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      ref.current.position.set(v.fixed, 0, pos + 4);
      ref.current.rotation.y = v.dir === 1 ? 0 : Math.PI;
    }
  });

  const bodyLen = v.isVan ? 3.2 : 2.6;
  const bodyH = v.isVan ? 0.95 : 0.56;

  return (
    <group ref={ref}>
      {/* Painted car chassis */}
      <mesh position={[0, 0.36 + (v.isVan ? 0.14 : 0), 0]}>
        <boxGeometry args={[1.28, bodyH, bodyLen]} />
        <meshStandardMaterial color={v.color} roughness={0.32} metalness={0.55} />
      </mesh>
      {/* Tinted glass cabin */}
      {!v.isVan && (
        <mesh position={[0, 0.86, -0.14]}>
          <boxGeometry args={[1.12, 0.48, 1.38]} />
          <meshStandardMaterial color="#1E293B" roughness={0.18} metalness={0.75} />
        </mesh>
      )}
      {v.isVan && (
        <mesh position={[0, 0.72, bodyLen / 2 - 0.14]}>
          <boxGeometry args={[1.12, 0.42, 0.22]} />
          <meshStandardMaterial color="#BAE6FD" roughness={0.15} metalness={0.6} />
        </mesh>
      )}
      {/* 4 rubber wheels */}
      {[
        [-0.64, 0.2, bodyLen * 0.3],
        [0.64, 0.2, bodyLen * 0.3],
        [-0.64, 0.2, -bodyLen * 0.3],
        [0.64, 0.2, -bodyLen * 0.3],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.16, 12]} />
          <meshStandardMaterial color="#111827" roughness={0.9} />
        </mesh>
      ))}
      {/* Warm headlights */}
      <mesh position={[-0.4, 0.36, bodyLen / 2 + 0.02]}>
        <boxGeometry args={[0.24, 0.12, 0.04]} />
        <meshBasicMaterial color="#FEF08A" />
      </mesh>
      <mesh position={[0.4, 0.36, bodyLen / 2 + 0.02]}>
        <boxGeometry args={[0.24, 0.12, 0.04]} />
        <meshBasicMaterial color="#FEF08A" />
      </mesh>
      {/* Red taillights */}
      <mesh position={[-0.4, 0.36, -bodyLen / 2 - 0.02]}>
        <boxGeometry args={[0.26, 0.12, 0.04]} />
        <meshBasicMaterial color="#EF4444" />
      </mesh>
      <mesh position={[0.4, 0.36, -bodyLen / 2 - 0.02]}>
        <boxGeometry args={[0.26, 0.12, 0.04]} />
        <meshBasicMaterial color="#EF4444" />
      </mesh>
    </group>
  );
}

function RoadSegment({
  x,
  z,
  width,
  depth,
  vertical = false,
  stripeColor = "#FACC15",
  stripeCount = 6,
}: {
  x: number;
  z: number;
  width: number;
  depth: number;
  vertical?: boolean;
  stripeColor?: string;
  stripeCount?: number;
}) {
  const dashes = useMemo(() => {
    const out: number[] = [];
    const span = vertical ? depth : width;
    const step = span / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      out.push(-span / 2 + step * (i + 0.5));
    }
    return out;
  }, [width, depth, vertical, stripeCount]);

  return (
    <group position={[x, 0, z]}>
      {/* Concrete sidewalk curb */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.008, 0]}>
        <planeGeometry args={[width + (vertical ? 1.2 : 0), depth + (vertical ? 0 : 1.2)]} />
        <meshStandardMaterial color="#8A94A6" roughness={0.9} metalness={0.05} />
      </mesh>
      {/* Charcoal asphalt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#262B36" roughness={0.94} metalness={0.06} />
      </mesh>
      {/* Edge shoulder paint */}
      {vertical ? (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-width / 2 + 0.15, 0.006, 0]}>
            <planeGeometry args={[0.08, depth]} />
            <meshBasicMaterial color="#F8FAFC" transparent opacity={0.45} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[width / 2 - 0.15, 0.006, 0]}>
            <planeGeometry args={[0.08, depth]} />
            <meshBasicMaterial color="#F8FAFC" transparent opacity={0.45} />
          </mesh>
        </>
      ) : (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -depth / 2 + 0.15]}>
            <planeGeometry args={[width, 0.08]} />
            <meshBasicMaterial color="#F8FAFC" transparent opacity={0.45} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, depth / 2 - 0.15]}>
            <planeGeometry args={[width, 0.08]} />
            <meshBasicMaterial color="#F8FAFC" transparent opacity={0.45} />
          </mesh>
        </>
      )}
      {/* Dashed center lane dividers */}
      {dashes.map((offset, idx) => (
        <mesh
          key={idx}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[vertical ? 0 : offset, 0.007, vertical ? offset : 0]}
        >
          <planeGeometry args={[vertical ? 0.13 : 1.5, vertical ? 1.5 : 0.13]} />
          <meshBasicMaterial color={stripeColor} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function Crosswalk({ x, z, vertical = false }: { x: number; z: number; vertical?: boolean }) {
  const bars = [-1.2, -0.6, 0, 0.6, 1.2];
  return (
    <group position={[x, 0.009, z]}>
      {bars.map((offset, idx) => (
        <mesh
          key={idx}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[vertical ? 0 : offset, 0, vertical ? offset : 0]}
        >
          <planeGeometry args={[vertical ? 2.4 : 0.34, vertical ? 0.34 : 2.4]} />
          <meshBasicMaterial color="#F8FAFC" transparent opacity={0.88} />
        </mesh>
      ))}
    </group>
  );
}

type PlayerPosRef = { current: { x: number; z: number } };

/** Slab-method segment vs AABB check so any building between camera and player hides cleanly. */
function segmentIntersectsAABB(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  minX: number,
  minY: number,
  minZ: number,
  maxX: number,
  maxY: number,
  maxZ: number
): boolean {
  let tmin = 0;
  let tmax = 1;
  const checkAxis = (p0: number, p1: number, bmin: number, bmax: number): boolean => {
    const d = p1 - p0;
    if (Math.abs(d) < 1e-6) {
      return p0 >= bmin && p0 <= bmax;
    }
    const inv = 1 / d;
    let t1 = (bmin - p0) * inv;
    let t2 = (bmax - p0) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    return tmin <= tmax;
  };
  return (
    checkAxis(ax, bx, minX, maxX) &&
    checkAxis(ay, by, minY, maxY) &&
    checkAxis(az, bz, minZ, maxZ)
  );
}

function RealisticBuilding({ b, playerPosRef }: { b: BuildingSpec; playerPosRef?: PlayerPosRef }) {
  const groupRef = useRef<THREE.Group>(null);
  const rows = useMemo(() => {
    const count = Math.max(3, Math.floor(b.h / 2.6));
    return Array.from({ length: count }, (_, i) => 2.1 + i * 2.4).filter((y) => y < b.h - 1.1);
  }, [b.h]);

  useFrame(({ camera }) => {
    const grp = groupRef.current;
    if (!grp) return;
    const padXZ = 4.2;
    const minX = b.x - b.w / 2 - padXZ;
    const maxX = b.x + b.w / 2 + padXZ;
    const minZ = b.z - b.d / 2 - padXZ;
    const maxZ = b.z + b.d / 2 + padXZ;
    const minY = -1;
    const maxY = b.h + (b.hasAntenna ? 5.6 : 1.5);
    const cx = camera.position.x;
    const cy = camera.position.y;
    const cz = camera.position.z;

    // Hide if camera sits inside/right against this building OR if it blocks the player/office sightline
    const camTooClose = cx >= minX && cx <= maxX && cz >= minZ && cz <= maxZ && cy <= maxY + 3;
    const tx = playerPosRef ? playerPosRef.current.x : 0;
    const tz = playerPosRef ? playerPosRef.current.z : 0;
    const blocksPlayer = segmentIntersectsAABB(cx, cy, cz, tx, 1.1, tz, minX, minY, minZ, maxX, maxY, maxZ);
    const blocksOfficeCenter = segmentIntersectsAABB(cx, cy, cz, 0, 1.5, 4, minX + 1.5, minY, minZ + 1.5, maxX - 1.5, maxY, maxZ - 1.5);

    grp.visible = !(camTooClose || blocksPlayer || blocksOfficeCenter);
  });

  return (
    <group ref={groupRef} position={[b.x, 0, b.z]}>
      {/* Raised concrete building foundation apron */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[b.w + 1.0, 0.28, b.d + 1.0]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.88} />
      </mesh>
      {/* Main architectural facade */}
      <mesh position={[0, b.h / 2 + 0.25, 0]}>
        <boxGeometry args={[b.w, b.h, b.d]} />
        <meshStandardMaterial
          color={b.body}
          roughness={b.style === "glass" ? 0.28 : 0.72}
          metalness={b.style === "glass" ? 0.55 : 0.12}
        />
      </mesh>
      {/* Warm lit floor-by-floor windows */}
      {rows.map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]}>
          <boxGeometry args={[b.w + 0.08, b.style === "glass" ? 1.1 : 0.65, b.d + 0.08]} />
          <meshStandardMaterial
            color={b.windowColor}
            emissive={b.windowColor}
            emissiveIntensity={idx % 2 === 0 ? 0.36 : 0.14}
            roughness={0.22}
            metalness={0.5}
          />
        </mesh>
      ))}
      {/* Ground-floor lobby glass awning */}
      <mesh position={[0, 1.85, b.d / 2 + 0.45]}>
        <boxGeometry args={[b.w * 0.46, 0.14, 0.9]} />
        <meshStandardMaterial color={b.trim} roughness={0.4} metalness={0.45} />
      </mesh>
      {/* Rooftop cornice parapet */}
      <mesh position={[0, b.h + 0.38, 0]}>
        <boxGeometry args={[b.w + 0.35, 0.38, b.d + 0.35]} />
        <meshStandardMaterial color={b.trim} roughness={0.6} metalness={0.2} />
      </mesh>
      {/* Rooftop green terrace / bushes */}
      {b.hasRoofGarden && (
        <group position={[0, b.h + 0.6, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <planeGeometry args={[b.w - 1.2, b.d - 1.2]} />
            <meshStandardMaterial color="#16A34A" roughness={0.85} />
          </mesh>
          <mesh position={[-b.w * 0.22, 0.4, 0]}>
            <sphereGeometry args={[0.55, 8, 8]} />
            <meshStandardMaterial color="#15803D" roughness={0.8} />
          </mesh>
          <mesh position={[b.w * 0.22, 0.35, 0.2]}>
            <sphereGeometry args={[0.45, 8, 8]} />
            <meshStandardMaterial color="#22C55E" roughness={0.8} />
          </mesh>
        </group>
      )}
      {/* Rooftop Helipad circle */}
      {b.hasHelipad && (
        <group position={[0, b.h + 0.62, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.6, 2.0, 24]} />
            <meshBasicMaterial color="#FACC15" />
          </mesh>
        </group>
      )}
      {/* Antenna spire + aviation red beacon */}
      {b.hasAntenna && (
        <group>
          <mesh position={[0, b.h + 2.6, 0]}>
            <cylinderGeometry args={[0.06, 0.12, 4.4, 8]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[0, b.h + 4.9, 0]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshBasicMaterial color="#EF4444" />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Realistic, colorful 3D tech-campus environment: lush green lawns, asphalt roads
 * with yellow/white lane markings, moving painted vehicles, layered swaying trees
 * (oak, pine, cherry blossom, autumn maple), flower beds, park benches, fountain,
 * streetlamps, NEWSTARS HQ portal, and richly colored architectural buildings.
 */
export default function CampusEnvironment({ playerPosRef }: { playerPosRef?: PlayerPosRef }) {
  return (
    <group>
      {/* ── Outer City Ring Roads (Yellow center dashes on boulevards) ── */}
      <RoadSegment x={0} z={-22.5} width={60} depth={4.8} stripeColor="#FACC15" stripeCount={12} />
      <RoadSegment x={0} z={30.5} width={60} depth={4.8} stripeColor="#FACC15" stripeCount={12} />
      <RoadSegment x={-22.5} z={4} width={4.2} depth={58} vertical stripeColor="#FACC15" stripeCount={12} />
      <RoadSegment x={22.5} z={4} width={4.2} depth={58} vertical stripeColor="#FACC15" stripeCount={12} />

      {/* ── Internal Campus Roads between the 4 rows of rooms ── */}
      <RoadSegment x={0} z={-8.0} width={40.6} depth={2.5} stripeColor="#F8FAFC" stripeCount={9} />
      <RoadSegment x={0} z={4.0} width={40.6} depth={2.5} stripeColor="#F8FAFC" stripeCount={9} />
      <RoadSegment x={0} z={16.0} width={40.6} depth={2.5} stripeColor="#F8FAFC" stripeCount={9} />

      {/* ── Stone Pedestrian Walkways linking side-by-side rooms ── */}
      {[
        [-7.25, -14, 3.5, 2.2],
        [7.25, -14, 3.5, 2.2],
        [-7.25, -2, 3.5, 2.2],
        [7.25, -2, 3.5, 2.2],
        [3.0, 10, 5.0, 2.2],
        [-2.0, 22, 6.0, 2.2],
      ].map(([x, z, w, d], idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, z]}>
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial color="#64748B" roughness={0.88} />
        </mesh>
      ))}

      {/* ── Crisp Zebra Crosswalks ── */}
      <Crosswalk x={0} z={-22.5} />
      <Crosswalk x={0} z={30.5} />
      <Crosswalk x={-22.5} z={-8.0} vertical />
      <Crosswalk x={22.5} z={-8.0} vertical />
      <Crosswalk x={-22.5} z={4.0} vertical />
      <Crosswalk x={22.5} z={4.0} vertical />
      <Crosswalk x={-22.5} z={16.0} vertical />
      <Crosswalk x={22.5} z={16.0} vertical />

      {/* ── Animated Real-World Traffic on Outer Ring Roads ── */}
      {VEHICLES.map((v) => (
        <MovingVehicle key={v.id} v={v} />
      ))}

      {/* ── Main NEWSTARS HQ Entrance Arch & Corner Columns ── */}
      <group position={[0, 0, -19.5]}>
        <mesh position={[-3.4, 2.2, 0]}>
          <boxGeometry args={[0.5, 4.4, 0.5]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[3.4, 2.2, 0]}>
          <boxGeometry args={[0.5, 4.4, 0.5]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0, 4.35, 0]}>
          <boxGeometry args={[7.8, 0.6, 0.65]} />
          <meshStandardMaterial color="#1E293B" emissive="#4F46E5" emissiveIntensity={0.3} metalness={0.4} roughness={0.35} />
        </mesh>
        <mesh position={[0, 4.02, 0]}>
          <boxGeometry args={[7.0, 0.08, 0.14]} />
          <meshBasicMaterial color="#38BDF8" />
        </mesh>
        <Html center position={[0, 4.42, 0.36]} zIndexRange={[0, 0]} style={{ pointerEvents: "none" }}>
          <div
            style={{
              fontSize: "9px",
              fontWeight: 900,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#FFFFFF",
              textShadow: "0 0 12px #38BDF8",
              whiteSpace: "nowrap",
            }}
          >
            NEWSTARS HQ
          </div>
        </Html>
      </group>

      {/* Corner Glass Pillars */}
      {[
        [-20.0, -19.5, "#8B5CF6"],
        [20.0, -19.5, "#22D3EE"],
        [-20.0, 27.5, "#F59E0B"],
        [20.0, 27.5, "#2DD4BF"],
      ].map(([x, z, col], idx) => (
        <group key={idx} position={[x as number, 0, z as number]}>
          <mesh position={[0, 2.0, 0]}>
            <boxGeometry args={[0.62, 4.0, 0.62]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.4} roughness={0.45} />
          </mesh>
          <mesh position={[0, 2.0, 0.33]}>
            <boxGeometry args={[0.1, 3.6, 0.05]} />
            <meshBasicMaterial color={col as string} />
          </mesh>
        </group>
      ))}

      {/* ── Warm Classic-Modern Streetlamps ── */}
      {LAMP_POSITIONS.map(([x, z], idx) => (
        <group key={idx} position={[x, 0, z]}>
          <mesh position={[0, 1.55, 0]}>
            <cylinderGeometry args={[0.05, 0.09, 3.1, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 3.14, 0]}>
            <sphereGeometry args={[0.18, 10, 10]} />
            <meshBasicMaterial color="#FEF08A" />
          </mesh>
        </group>
      ))}

      {/* ── Realistic Multi-Layered Swaying Trees (Oak, Pine, Blossom, Autumn) ── */}
      {TREE_SPECS.map((spec, idx) => (
        <RealisticTree key={idx} spec={spec} idx={idx} />
      ))}

      {/* ── Colorful Flower Beds ── */}
      {FLOWER_BED_SPECS.map(([x, z, cols], idx) => (
        <FlowerBed key={idx} x={x} z={z} colors={cols} />
      ))}

      {/* ── Wooden Park Benches ── */}
      {BENCH_SPECS.map(([x, z, rotY], idx) => (
        <ParkBench key={idx} x={x} z={z} rotY={rotY} />
      ))}

      {/* ── North Entrance Courtyard Fountains ── */}
      <CourtyardFountain x={-12.5} z={-27.2} />
      <CourtyardFountain x={12.5} z={-27.2} />

      {/* ── Realistic Multi-Material Colored Buildings ── */}
      {CAMPUS_BUILDINGS.map((b, idx) => (
        <RealisticBuilding key={idx} b={b} playerPosRef={playerPosRef} />
      ))}
    </group>
  );
}
