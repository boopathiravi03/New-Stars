import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SEAT_DEFS, type RoomSpec, type SeatSpec } from "../rooms";
import CeoCabinGrandSuite from "./CeoCabinGrandSuite";
import DepartmentLuxurySuites from "./DepartmentLuxurySuites";
import { getPerforatedSteelTextures } from "./dustbinTextures";

export interface BinCounts {
  paper: number;
  cups: number;
}

export interface WasteTossEvent {
  id: string;
  roomKey: string;
  kind: "cup" | "paper";
  fromPos: [number, number, number];
  targetPos: [number, number, number];
  createdAt: number;
}

export function getDustbinLocalPos(room: RoomSpec): [number, number, number] {
  const hw = room.size[0] / 2;
  const hd = room.size[1] / 2;
  // Tucked cleanly inside front-right corner well clear of the front half-wall & plants
  const offsetX = room.key === "reception" ? 1.9 : 1.18;
  return [hw - offsetX, 0, hd - 1.38];
}

export function getDustbinWorldPos(
  room: RoomSpec,
  _kind?: "paper" | "cup"
): [number, number, number] {
  const [lx, ly, lz] = getDustbinLocalPos(room);
  void _kind;
  return [room.center[0] + lx, ly + 0.56, room.center[2] + lz];
}

/**
 * Classic commercial cylindrical perforated stainless-steel office waste bin
 * (matches the user's reference: matte rubber base bumper, solid brushed lower
 * collar, see-through circular-perforated steel mesh wall with real alphaTest
 * cutouts, polished chrome upper collar band, rolled top lip, and hollow
 * interior where tossed paper balls & coffee cups accumulate visibly inside).
 */
function DualDustbinStation({
  position,
  paperCount = 0,
  cupCount = 0,
  activeTossKind = null,
  onClick,
}: {
  position: [number, number, number];
  paperCount?: number;
  cupCount?: number;
  activeTossKind?: "paper" | "cup" | null;
  onClick?: () => void;
}) {
  const [hover, setHover] = useState(false);
  const binRef = useRef<THREE.Group>(null);
  const { colorMap, alphaMap } = useMemo(() => getPerforatedSteelTextures(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const blend = 1 - Math.exp(-12 * dt);
    const scaleTarget = activeTossKind ? 1.07 : hover ? 1.04 : 1.0;
    if (binRef.current) {
      const s = THREE.MathUtils.lerp(binRef.current.scale.x, scaleTarget, blend);
      binRef.current.scale.set(s, s, s);
    }
  });

  const shownPaper = Math.min(paperCount, 8);
  const shownCups = Math.min(cupCount, 6);
  const rBot = 0.22;
  const rTop = 0.246;

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = "";
      }}
    >
      <group ref={binRef}>
        {/* Dark matte-rubber bottom floor bumper ring flush at y = 0 */}
        <mesh position={[0, 0.017, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[rBot + 0.004, 0.018, 12, 36]} />
          <meshStandardMaterial color="#1F242B" roughness={0.92} metalness={0.08} />
        </mesh>

        {/* Solid brushed stainless interior bottom floor plate */}
        <mesh position={[0, 0.024, 0]}>
          <cylinderGeometry args={[rBot, rBot, 0.016, 36]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.34} metalness={0.85} />
        </mesh>

        {/* Solid polished stainless lower rim band */}
        <mesh position={[0, 0.068, 0]}>
          <cylinderGeometry args={[rBot + 0.004, rBot, 0.082, 36, 1, true]} />
          <meshStandardMaterial
            map={colorMap}
            color="#DCE4EE"
            roughness={0.22}
            metalness={0.92}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* See-through perforated stainless-steel mesh cylinder (real cutout holes!) */}
        <mesh position={[0, 0.315, 0]}>
          <cylinderGeometry args={[rTop - 0.006, rBot + 0.004, 0.415, 42, 1, true]} />
          <meshStandardMaterial
            map={colorMap}
            alphaMap={alphaMap}
            alphaTest={0.48}
            color="#E8EEF5"
            roughness={0.2}
            metalness={0.92}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Crisp horizontal beaded ring seam below upper collar */}
        <mesh position={[0, 0.522, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[rTop - 0.003, 0.006, 10, 38]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.18} metalness={0.95} />
        </mesh>

        {/* Solid mirror-chrome upper collar band */}
        <mesh position={[0, 0.57, 0]}>
          <cylinderGeometry args={[rTop, rTop - 0.006, 0.095, 40, 1, true]} />
          <meshStandardMaterial
            map={colorMap}
            color="#F1F5F9"
            roughness={0.14}
            metalness={0.94}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Smooth rolled polished stainless-steel top rim lip */}
        <mesh position={[0, 0.618, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[rTop, 0.011, 12, 40]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.14} metalness={0.95} />
        </mesh>

        {/* Crumpled white paper balls resting visibly inside through mesh & open top */}
        {Array.from({ length: shownPaper }).map((_, i) => {
          const ang = i * 2.15;
          const rad = 0.065 + (i % 2) * 0.055;
          return (
            <mesh
              key={`p-${i}`}
              position={[
                Math.cos(ang) * rad,
                0.08 + Math.floor(i / 2) * 0.072,
                Math.sin(ang) * rad,
              ]}
              rotation={[i * 0.7, i * 1.1, 0.3]}
            >
              <dodecahedronGeometry args={[0.058, 0]} />
              <meshStandardMaterial color={i % 2 === 0 ? "#F8FAFC" : "#E2E8F0"} roughness={0.92} />
            </mesh>
          );
        })}

        {/* Used white/amber-sleeve coffee cups resting visibly inside the hollow bin */}
        {Array.from({ length: shownCups }).map((_, i) => {
          const ang = i * 1.85 + 0.6;
          const rad = 0.075 + (i % 2) * 0.04;
          return (
            <group
              key={`c-${i}`}
              position={[Math.cos(ang) * rad, 0.095 + i * 0.065, Math.sin(ang) * rad]}
              rotation={[0.42 * (i % 2 === 0 ? 1 : -1), i * 1.3, 0.35]}
            >
              <mesh>
                <cylinderGeometry args={[0.044, 0.036, 0.098, 12]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
              </mesh>
              <mesh position={[0, -0.004, 0]}>
                <cylinderGeometry args={[0.0445, 0.041, 0.04, 12]} />
                <meshStandardMaterial color="#D97706" roughness={0.78} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Subtle emerald floor hover target ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
        <ringGeometry args={[rBot + 0.05, rBot + 0.115, 32]} />
        <meshBasicMaterial
          color={hover || activeTossKind ? "#34D399" : "#94A3B8"}
          transparent
          opacity={hover || activeTossKind ? 0.85 : 0.25}
        />
      </mesh>
    </group>
  );
}

function TossingWaste3D({ tossEvent }: { tossEvent: WasteTossEvent }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const elapsed = (Date.now() - tossEvent.createdAt) / 560;
    const u = THREE.MathUtils.clamp(elapsed, 0, 1);
    const x = THREE.MathUtils.lerp(tossEvent.fromPos[0], tossEvent.targetPos[0], u);
    const z = THREE.MathUtils.lerp(tossEvent.fromPos[2], tossEvent.targetPos[2], u);
    const baseY = THREE.MathUtils.lerp(1.08, tossEvent.targetPos[1] + 0.02, u);
    const arcH = 1.15;
    const y = baseY + 4 * arcH * u * (1 - u);
    ref.current.position.set(x, y, z);
    ref.current.rotation.x = u * Math.PI * 3.5;
    ref.current.rotation.z = u * Math.PI * 2.2;
    ref.current.visible = elapsed <= 1.05;
  });

  return (
    <group ref={ref} position={tossEvent.fromPos}>
      {tossEvent.kind === "cup" ? (
        <>
          <mesh>
            <cylinderGeometry args={[0.044, 0.038, 0.1, 12]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.004, 0]}>
            <cylinderGeometry args={[0.045, 0.042, 0.042, 12]} />
            <meshStandardMaterial color="#D97706" roughness={0.78} />
          </mesh>
        </>
      ) : (
        <mesh>
          <dodecahedronGeometry args={[0.068, 0]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.92} />
        </mesh>
      )}
    </group>
  );
}

function EspressoBarStation({
  brewing = false,
  onServeCoffee,
}: {
  brewing?: boolean;
  onServeCoffee?: () => void;
}) {
  const [hover, setHover] = useState(false);
  const steamGroupRef = useRef<THREE.Group>(null);
  const pourRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (steamGroupRef.current) {
      steamGroupRef.current.children.forEach((child, i) => {
        const speed = brewing ? 0.95 : 0.45;
        const lift = (t * speed + i * 0.12) % (brewing ? 0.54 : 0.34);
        child.position.y = 0.96 + lift;
        child.position.x = 0.16 + Math.sin(t * 3 + i * 1.9) * (brewing ? 0.045 : 0.015);
        child.scale.setScalar((brewing ? 1.15 : 0.72) + lift * 1.8);
      });
    }
    if (pourRef.current) {
      pourRef.current.scale.set(
        1 + Math.sin(t * 28) * 0.25,
        1,
        1 + Math.cos(t * 24) * 0.25
      );
    }
  });
  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onServeCoffee?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = "";
      }}
    >
      {/* Walnut & steel coffee bar cabinet right beside the CEO Cabin lounge sofa */}
      <mesh position={[0, 0.39, 0]}>
        <boxGeometry args={[0.56, 0.78, 1.02]} />
        <meshStandardMaterial color="#3E2A1E" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.79, 0]}>
        <boxGeometry args={[0.62, 0.04, 1.08]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.28} metalness={0.22} />
      </mesh>
      {/* Glowing amber front coffee bar accent strip */}
      <mesh position={[0.285, 0.62, 0]}>
        <boxGeometry args={[0.014, 0.04, 0.86]} />
        <meshBasicMaterial color={brewing ? "#34D399" : hover ? "#FDE68A" : "#F59E0B"} />
      </mesh>
      {/* Brushed stainless-steel espresso machine */}
      <mesh position={[0.0, 0.98, -0.18]}>
        <boxGeometry args={[0.34, 0.34, 0.38]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.26} metalness={0.86} />
      </mesh>
      <mesh position={[0.175, 1.02, -0.18]}>
        <boxGeometry args={[0.02, 0.06, 0.24]} />
        <meshStandardMaterial color="#18181B" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* Live brew status LED bar */}
      <mesh position={[0.186, 1.09, -0.18]}>
        <boxGeometry args={[0.012, 0.018, 0.14]} />
        <meshBasicMaterial color={brewing ? "#10B981" : "#F59E0B"} />
      </mesh>
      {/* Portafilter spout */}
      <mesh position={[0.18, 0.94, -0.18]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.015, 0.09, 8]} />
        <meshStandardMaterial color="#09090B" />
      </mesh>
      {/* Warm brew spotlight when actively extracting espresso */}
      {brewing && (
        <pointLight position={[0.32, 0.98, -0.18]} intensity={3.2} color="#FBBF24" distance={3.2} />
      )}
      {/* Live dark-amber espresso pour stream into cup */}
      {brewing && (
        <mesh ref={pourRef} position={[0.18, 0.895, -0.18]}>
          <cylinderGeometry args={[0.008, 0.011, 0.085, 8]} />
          <meshBasicMaterial color="#7C2D12" />
        </mesh>
      )}
      {/* Stacked white ceramic cups */}
      {[[0.08, 0.85, 0.26], [0.08, 0.85, 0.4], [-0.08, 0.85, 0.33]].map(([mx, my, mz], i) => (
        <mesh key={i} position={[mx, my, mz]}>
          <cylinderGeometry args={[0.045, 0.038, 0.085, 12]} />
          <meshStandardMaterial color={hover ? "#FEF3C7" : "#F8FAFC"} roughness={0.25} />
        </mesh>
      ))}
      {/* Fresh espresso mug + amber sleeve + multi-puff rising steam */}
      <mesh position={[0.18, 0.845, -0.18]}>
        <cylinderGeometry args={[0.042, 0.036, 0.082, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
      </mesh>
      <mesh position={[0.18, 0.845, -0.18]}>
        <cylinderGeometry args={[0.0425, 0.04, 0.034, 12]} />
        <meshStandardMaterial color="#D97706" roughness={0.78} />
      </mesh>
      <group ref={steamGroupRef}>
        <mesh position={[0.16, 1.0, -0.18]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={brewing ? 0.65 : 0.42} />
        </mesh>
        <mesh position={[0.18, 1.12, -0.16]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={brewing ? 0.5 : 0.3} />
        </mesh>
        <mesh position={[0.15, 1.22, -0.2]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={brewing ? 0.38 : 0.2} />
        </mesh>
      </group>
      {/* Subtle glowing floor click ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.42, 0.024, 0]}>
        <ringGeometry args={[0.2, 0.3, 22]} />
        <meshBasicMaterial
          color={brewing ? "#34D399" : hover ? "#FDE68A" : "#F59E0B"}
          transparent
          opacity={brewing || hover ? 0.92 : 0.38}
        />
      </mesh>
    </group>
  );
}

function PottedPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {/* Matte ceramic planter pot */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.2, 0.15, 0.4, 12]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.62} metalness={0.05} />
      </mesh>
      {/* Rich soil top */}
      <mesh position={[0, 0.39, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.04, 12]} />
        <meshStandardMaterial color="#3B2A20" roughness={0.95} />
      </mesh>
      {/* Layered stylized foliage clusters */}
      <mesh position={[0, 0.68, 0]}>
        <dodecahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#15803D" roughness={0.78} />
      </mesh>
      <mesh position={[0.14, 0.84, 0.08]}>
        <dodecahedronGeometry args={[0.19, 0]} />
        <meshStandardMaterial color="#22C55E" roughness={0.72} />
      </mesh>
      <mesh position={[-0.13, 0.82, -0.09]}>
        <dodecahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color="#16A34A" roughness={0.74} />
      </mesh>
    </group>
  );
}

function LoungeSofa({ position, rotation = [0, 0, 0], color = "#4C1D95" }: { position: [number, number, number]; rotation?: [number, number, number]; color?: string }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Base cushion */}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[1.65, 0.24, 0.7]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.5, -0.27]}>
        <boxGeometry args={[1.65, 0.44, 0.18]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {/* Armrests */}
      <mesh position={[-0.76, 0.36, 0]}>
        <boxGeometry args={[0.14, 0.36, 0.7]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      <mesh position={[0.76, 0.36, 0]}>
        <boxGeometry args={[0.14, 0.36, 0.7]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {/* Accent pillows */}
      <mesh position={[-0.45, 0.44, -0.1]} rotation={[0.1, 0.15, 0.1]}>
        <boxGeometry args={[0.28, 0.24, 0.1]} />
        <meshStandardMaterial color="#22D3EE" roughness={0.8} />
      </mesh>
      <mesh position={[0.45, 0.44, -0.1]} rotation={[0.1, -0.12, -0.1]}>
        <boxGeometry args={[0.28, 0.24, 0.1]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.8} />
      </mesh>
      {/* Walnut legs */}
      {[[-0.68, -0.24], [0.68, -0.24], [-0.68, 0.24], [0.68, 0.24]].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.06, lz]}>
          <cylinderGeometry args={[0.035, 0.025, 0.12, 8]} />
          <meshStandardMaterial color="#5C4033" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function CoffeeTable({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[0.92, 0.05, 0.52]} />
        <meshStandardMaterial color="#7C583B" roughness={0.42} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.36, 0.05]}>
        <boxGeometry args={[0.32, 0.025, 0.22]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
      </mesh>
      {[[-0.36, -0.18], [0.36, -0.18], [-0.36, 0.18], [0.36, 0.18]].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.16, lz]}>
          <boxGeometry args={[0.04, 0.32, 0.04]} />
          <meshStandardMaterial color="#18181B" roughness={0.4} metalness={0.75} />
        </mesh>
      ))}
    </group>
  );
}

interface OfficeProps3DProps {
  rooms: RoomSpec[];
  seatedSeatId?: string | null;
  conferenceSpeakerSeatId?: string | null;
  conferenceSpeakerColor?: string;
  espressoBrewing?: boolean;
  binCounts?: Record<string, BinCounts>;
  tossEvent?: WasteTossEvent | null;
  onSeatClick?: (seat: SeatSpec) => void;
  onServeCoffee?: () => void;
  onBinClick?: (room: RoomSpec) => void;
}

/**
 * Lived-in interior furniture & decor placed safely in perimeter/lounge zones
 * so they never block workstations, doorways, or A* corridor paths.
 */
export default function OfficeProps3D({
  rooms,
  seatedSeatId = null,
  conferenceSpeakerSeatId = null,
  conferenceSpeakerColor = "#22D3EE",
  espressoBrewing = false,
  binCounts = {},
  tossEvent = null,
  onSeatClick,
  onServeCoffee,
  onBinClick,
}: OfficeProps3DProps) {
  const [hoveredSeatId, setHoveredSeatId] = useState<string | null>(null);
  const conferenceSeats = SEAT_DEFS.filter((s) => s.roomKey === "conference");
  const presentationSeats = SEAT_DEFS.filter((s) => s.roomKey === "presentation");

  return (
    <group>
      {rooms.map((r) => {
        const [cx, , cz] = r.center;
        const [w, d] = r.size;
        const hw = w / 2;
        const hd = d / 2;
        return (
          <group key={`props-${r.key}`} position={[cx, 0, cz]}>
            {/* Soft woven department rug centering each room (non-CEO rooms get bespoke luxury architecture!) */}
            {r.key !== "reception" ? (
              <DepartmentLuxurySuites room={r} />
            ) : (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0.4]}>
                <planeGeometry args={[Math.min(w - 2.6, 7.6), Math.min(d - 2.4, 5.2)]} />
                <meshStandardMaterial color={r.accent} transparent opacity={0.11} roughness={0.96} />
              </mesh>
            )}

            {/* Twin architectural potted plants in back corners */}
            <PottedPlant position={[-hw + 0.72, 0, -hd + 0.75]} scale={0.95} />
            <PottedPlant position={[hw - 0.72, 0, -hd + 0.75]} scale={1.05} />

            {/* Dual Paper & Coffee-Cup Recycling Dustbin in EVERY hall */}
            <DualDustbinStation
              position={getDustbinLocalPos(r)}
              paperCount={binCounts[r.key]?.paper || 0}
              cupCount={binCounts[r.key]?.cups || 0}
              activeTossKind={tossEvent?.roomKey === r.key ? tossEvent.kind : null}
              onClick={() => onBinClick?.(r)}
            />

            {/* Executive lounge seating + grand suite architecture + clickable Espresso Bar inside CEO Cabin */}
            {r.key === "reception" && (
              <>
                <CeoCabinGrandSuite hw={hw} hd={hd} />
                <LoungeSofa position={[-hw + 1.4, 0, 2.35]} rotation={[0, Math.PI / 2, 0]} color="#4C1D95" />
                <CoffeeTable position={[-hw + 2.4, 0, 2.35]} />
                {/* French press + ceramic espresso cup resting on the lounge coffee table */}
                <group
                  position={[-hw + 2.4, 0.35, 2.2]}
                  onClick={(e) => {
                    e.stopPropagation();
                    onServeCoffee?.();
                  }}
                >
                  <mesh position={[-0.18, 0.06, 0]}>
                    <cylinderGeometry args={[0.042, 0.046, 0.12, 12]} />
                    <meshStandardMaterial color="#18181B" roughness={0.3} metalness={0.75} />
                  </mesh>
                  <mesh position={[0.02, 0.036, 0.08]}>
                    <cylinderGeometry args={[0.036, 0.03, 0.072, 12]} />
                    <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
                  </mesh>
                  <mesh position={[0.02, 0.068, 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.03, 12]} />
                    <meshStandardMaterial color="#3B2314" roughness={0.35} />
                  </mesh>
                </group>
                {/* Dedicated Espresso Bar Station against west wall */}
                <group position={[-hw + 0.56, 0, 0.65]}>
                  <EspressoBarStation brewing={espressoBrewing} onServeCoffee={onServeCoffee} />
                </group>
                <PottedPlant position={[hw - 0.78, 0, hd - 0.82]} scale={0.9} />
                <PottedPlant position={[-hw + 0.78, 0, hd - 0.82]} scale={0.85} />
              </>
            )}

            {/* Stylish inward-facing clickable chairs + table mics/tablets/glasses around the holographic Conference table */}
            {r.isConference && (
              <group>
                {conferenceSeats.map((seat) => {
                  const lx = seat.pos[0] - cx;
                  const lz = seat.pos[2] - cz;
                  const isActive = seatedSeatId === seat.id;
                  const isHover = hoveredSeatId === seat.id;
                  const isSpeaking = conferenceSpeakerSeatId === seat.id;
                  // Table prop position neatly aligned inward at radius 1.44m on tabletop (y = 0.52m)
                  const scaleIn = 1.44 / Math.hypot(lx, lz);
                  const tx = lx * scaleIn;
                  const tz = lz * scaleIn;
                  return (
                    <group key={seat.id}>
                      {/* Individual tabletop workstation kit: tablet slate, mic with live LED & glass tumbler */}
                      <group position={[tx, 0.52, tz]} rotation={[0, seat.yaw, 0]}>
                        {/* Sleek angled tablet / slate */}
                        <mesh position={[0, 0.014, 0.02]} rotation={[-0.22, 0, 0]}>
                          <boxGeometry args={[0.3, 0.014, 0.21]} />
                          <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.78} />
                        </mesh>
                        <mesh position={[0, 0.024, 0.02]} rotation={[-0.22 - Math.PI / 2, 0, 0]}>
                          <planeGeometry args={[0.26, 0.17]} />
                          <meshBasicMaterial color={isSpeaking ? conferenceSpeakerColor : "#38BDF8"} transparent opacity={isSpeaking ? 0.85 : 0.28} />
                        </mesh>
                        {/* Mini conference mic pod */}
                        <mesh position={[0.22, 0.018, 0.1]}>
                          <cylinderGeometry args={[0.042, 0.05, 0.028, 12]} />
                          <meshStandardMaterial color="#18181B" roughness={0.4} metalness={0.8} />
                        </mesh>
                        <mesh position={[0.22, 0.035, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
                          <ringGeometry args={[0.024, 0.038, 14]} />
                          <meshBasicMaterial color={isSpeaking ? conferenceSpeakerColor : "#64748B"} />
                        </mesh>
                        <mesh position={[0.22, 0.095, 0.075]} rotation={[-0.36, 0, 0]}>
                          <cylinderGeometry args={[0.006, 0.008, 0.13, 8]} />
                          <meshStandardMaterial color="#09090B" metalness={0.85} roughness={0.25} />
                        </mesh>
                        {/* Glass water tumbler */}
                        <mesh position={[-0.22, 0.05, 0.06]}>
                          <cylinderGeometry args={[0.032, 0.028, 0.09, 12]} />
                          <meshStandardMaterial color="#BAE6FD" transparent opacity={0.46} roughness={0.1} metalness={0.2} />
                        </mesh>
                      </group>

                      {/* Clickable chair */}
                      <group
                        position={[lx, 0, lz]}
                        rotation={[0, seat.yaw, 0]}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSeatClick?.(seat);
                        }}
                        onPointerOver={(e) => {
                          e.stopPropagation();
                          setHoveredSeatId(seat.id);
                          document.body.style.cursor = "pointer";
                        }}
                        onPointerOut={() => {
                          setHoveredSeatId((prev) => (prev === seat.id ? null : prev));
                          document.body.style.cursor = "";
                        }}
                      >
                        {/* Cushion seat */}
                        <mesh position={[0, 0.34, 0]}>
                          <cylinderGeometry args={[0.26, 0.24, 0.08, 14]} />
                          <meshStandardMaterial
                            color={isActive ? "#0891B2" : isHover ? "#4F46E5" : "#312E81"}
                            emissive={isActive ? "#22D3EE" : isSpeaking ? conferenceSpeakerColor : isHover ? "#818CF8" : "#000000"}
                            emissiveIntensity={isActive || isSpeaking ? 0.38 : isHover ? 0.25 : 0}
                            roughness={0.62}
                          />
                        </mesh>
                        {/* Pedestal leg */}
                        <mesh position={[0, 0.17, 0]}>
                          <cylinderGeometry args={[0.04, 0.08, 0.34, 8]} />
                          <meshStandardMaterial color="#18181B" roughness={0.4} metalness={0.8} />
                        </mesh>
                        {/* Backrest oriented behind the avatar (-Z local) so avatar always faces inward */}
                        <mesh position={[0, 0.56, -0.22]}>
                          <boxGeometry args={[0.42, 0.36, 0.06]} />
                          <meshStandardMaterial
                            color={isActive ? "#06B6D4" : isHover ? "#6366F1" : "#4338CA"}
                            roughness={0.62}
                          />
                        </mesh>
                        {/* Subtle seat indicator floor ring (or glowing spotlight halo when speaking!) */}
                        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
                          <ringGeometry args={[isSpeaking ? 0.36 : 0.31, isSpeaking ? 0.54 : 0.4, 28]} />
                          <meshBasicMaterial
                            color={isSpeaking ? conferenceSpeakerColor : isActive ? "#22D3EE" : "#A78BFA"}
                            transparent
                            opacity={isSpeaking ? 0.95 : isActive ? 0.9 : isHover ? 0.72 : 0.22}
                          />
                        </mesh>
                      </group>
                    </group>
                  );
                })}
              </group>
            )}

            {/* Plush sculpted clickable cinema theater sofas inside the Product Presentation Room */}
            {r.isPresentation && (
              <group>
                {/* Soft glowing center aisle walkway strip pointing straight to the stage */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 1.85]}>
                  <planeGeometry args={[1.1, 3.0]} />
                  <meshStandardMaterial color="#F59E0B" transparent opacity={0.1} roughness={0.9} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.58, 0.026, 1.85]}>
                  <planeGeometry args={[0.04, 2.9]} />
                  <meshBasicMaterial color="#F59E0B" transparent opacity={0.65} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.58, 0.026, 1.85]}>
                  <planeGeometry args={[0.04, 2.9]} />
                  <meshBasicMaterial color="#F59E0B" transparent opacity={0.65} />
                </mesh>

                {presentationSeats.map((seat) => {
                  const lx = seat.pos[0] - cx;
                  const lz = seat.pos[2] - cz;
                  const isActive = seatedSeatId === seat.id;
                  const isHover = hoveredSeatId === seat.id;
                  const cushionCol = isActive ? "#0E7490" : isHover ? "#3F4668" : "#282F48";
                  const trimCol = isActive ? "#22D3EE" : isHover ? "#FBBF24" : "#F59E0B";
                  return (
                    <group
                      key={seat.id}
                      position={[lx, 0, lz]}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSeatClick?.(seat);
                      }}
                      onPointerOver={(e) => {
                        e.stopPropagation();
                        setHoveredSeatId(seat.id);
                        document.body.style.cursor = "pointer";
                      }}
                      onPointerOut={() => {
                        setHoveredSeatId((prev) => (prev === seat.id ? null : prev));
                        document.body.style.cursor = "";
                      }}
                    >
                      {/* Brushed steel pedestal frame legs resting flush at y = 0 */}
                      {[-0.96, 0.96].map((tx) => (
                        <group key={tx} position={[tx, 0, 0]}>
                          <mesh position={[0, 0.14, 0]}>
                            <boxGeometry args={[0.06, 0.28, 0.46]} />
                            <meshStandardMaterial color="#1F2937" roughness={0.38} metalness={0.82} />
                          </mesh>
                          <mesh position={[0, 0.02, 0]}>
                            <boxGeometry args={[0.1, 0.04, 0.56]} />
                            <meshStandardMaterial color="#09090B" roughness={0.55} metalness={0.6} />
                          </mesh>
                        </group>
                      ))}
                      {/* Solid steel seat base beam */}
                      <mesh position={[0, 0.28, 0]}>
                        <boxGeometry args={[2.12, 0.06, 0.5]} />
                        <meshStandardMaterial color="#18181B" roughness={0.42} metalness={0.78} />
                      </mesh>
                      {/* Soft glowing under-seat theater LED strip */}
                      <mesh position={[0, 0.26, -0.255]}>
                        <boxGeometry args={[1.92, 0.022, 0.015]} />
                        <meshBasicMaterial color={trimCol} />
                      </mesh>
                      {/* Plush upholstered wide seat cushion (top flush at y = 0.44m) */}
                      <mesh position={[0, 0.375, -0.02]}>
                        <boxGeometry args={[2.02, 0.13, 0.52]} />
                        <meshStandardMaterial
                          color={cushionCol}
                          emissive={isActive ? "#22D3EE" : isHover ? "#F59E0B" : "#000000"}
                          emissiveIntensity={isActive ? 0.28 : isHover ? 0.22 : 0}
                          roughness={0.72}
                        />
                      </mesh>
                      {/* Subtle front rounded bolster edge */}
                      <mesh position={[0, 0.375, -0.27]} rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.065, 0.065, 2.02, 12]} />
                        <meshStandardMaterial color={cushionCol} roughness={0.72} />
                      </mesh>
                      {/* Reclined plush backrest behind avatar (+Z local, avatar faces north -Z) */}
                      <mesh position={[0, 0.65, 0.24]} rotation={[0.14, 0, 0]}>
                        <boxGeometry args={[2.04, 0.48, 0.12]} />
                        <meshStandardMaterial
                          color={isActive ? "#0891B2" : isHover ? "#464E75" : "#313858"}
                          roughness={0.74}
                        />
                      </mesh>
                      {/* Sleek amber/cyan top trim bar crowning the backrest */}
                      <mesh position={[0, 0.89, 0.272]} rotation={[0.14, 0, 0]}>
                        <boxGeometry args={[1.96, 0.032, 0.05]} />
                        <meshBasicMaterial color={trimCol} />
                      </mesh>
                      {/* Outer walnut-capped armrests framing each sofa bench */}
                      {[-1.06, 1.06].map((ax) => (
                        <group key={ax} position={[ax, 0.48, 0.0]}>
                          <mesh position={[0, -0.02, 0]}>
                            <boxGeometry args={[0.11, 0.32, 0.56]} />
                            <meshStandardMaterial color="#1F2437" roughness={0.68} />
                          </mesh>
                          <mesh position={[0, 0.15, 0]}>
                            <boxGeometry args={[0.13, 0.04, 0.58]} />
                            <meshStandardMaterial color="#6B4A31" roughness={0.42} metalness={0.12} />
                          </mesh>
                        </group>
                      ))}
                      {/* Subtle seat cushion target ring showing clearly where to click & sit */}
                      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.445, -0.02]}>
                        <ringGeometry args={[0.26, 0.33, 24]} />
                        <meshBasicMaterial
                          color={trimCol}
                          transparent
                          opacity={isActive ? 0.92 : isHover ? 0.8 : 0.32}
                        />
                      </mesh>
                    </group>
                  );
                })}
              </group>
            )}
          </group>
        );
      })}
      {tossEvent && <TossingWaste3D key={tossEvent.id} tossEvent={tossEvent} />}
    </group>
  );
}
