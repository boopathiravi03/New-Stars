import { useState } from "react";
import { SEAT_DEFS, type RoomSpec, type SeatSpec } from "../rooms";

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
  onSeatClick?: (seat: SeatSpec) => void;
}

/**
 * Lived-in interior furniture & decor placed safely in perimeter/lounge zones
 * so they never block workstations, doorways, or A* corridor paths.
 */
export default function OfficeProps3D({ rooms, seatedSeatId = null, onSeatClick }: OfficeProps3DProps) {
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
            {/* Soft woven department rug centering each room */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0.4]}>
              <planeGeometry args={[Math.min(w - 2.6, 7.6), Math.min(d - 2.4, 5.2)]} />
              <meshStandardMaterial color={r.accent} transparent opacity={0.11} roughness={0.96} />
            </mesh>

            {/* Twin architectural potted plants in back corners */}
            <PottedPlant position={[-hw + 0.72, 0, -hd + 0.75]} scale={0.95} />
            <PottedPlant position={[hw - 0.72, 0, -hd + 0.75]} scale={1.05} />

            {/* Executive lounge seating inside CEO Cabin */}
            {r.key === "reception" && (
              <>
                <LoungeSofa position={[-hw + 1.4, 0, 2.35]} rotation={[0, Math.PI / 2, 0]} color="#4C1D95" />
                <CoffeeTable position={[-hw + 2.4, 0, 2.35]} />
                <PottedPlant position={[hw - 0.78, 0, hd - 0.82]} scale={0.9} />
                <PottedPlant position={[-hw + 0.78, 0, hd - 0.82]} scale={0.85} />
              </>
            )}

            {/* Stylish inward-facing clickable chairs around the round holographic Conference table */}
            {r.isConference && (
              <group>
                {conferenceSeats.map((seat) => {
                  const lx = seat.pos[0] - cx;
                  const lz = seat.pos[2] - cz;
                  const isActive = seatedSeatId === seat.id;
                  const isHover = hoveredSeatId === seat.id;
                  return (
                    <group
                      key={seat.id}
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
                          emissive={isActive ? "#22D3EE" : isHover ? "#818CF8" : "#000000"}
                          emissiveIntensity={isActive ? 0.35 : isHover ? 0.25 : 0}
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
                      {/* Subtle seat indicator floor ring on hover / active */}
                      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
                        <ringGeometry args={[0.31, 0.4, 24]} />
                        <meshBasicMaterial
                          color={isActive ? "#22D3EE" : "#A78BFA"}
                          transparent
                          opacity={isActive ? 0.9 : isHover ? 0.72 : 0.22}
                        />
                      </mesh>
                    </group>
                  );
                })}
              </group>
            )}

            {/* Clickable audience bench seats inside the Product Presentation Room */}
            {r.isPresentation && (
              <group>
                {presentationSeats.map((seat) => {
                  const lx = seat.pos[0] - cx;
                  const lz = seat.pos[2] - cz;
                  const isActive = seatedSeatId === seat.id;
                  const isHover = hoveredSeatId === seat.id;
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
                      {/* Invisible generous click hitbox spanning bench seat */}
                      <mesh position={[0, 0.4, 0]}>
                        <boxGeometry args={[2.5, 0.5, 0.72]} />
                        <meshBasicMaterial transparent opacity={0} />
                      </mesh>
                      {/* Glowing seat cushion highlight */}
                      <mesh position={[0, 0.505, 0]}>
                        <boxGeometry args={[1.45, 0.03, 0.56]} />
                        <meshStandardMaterial
                          color={isActive ? "#22D3EE" : "#F59E0B"}
                          emissive={isActive ? "#22D3EE" : "#F59E0B"}
                          emissiveIntensity={isActive ? 0.65 : isHover ? 0.48 : 0.12}
                          transparent
                          opacity={isActive ? 0.75 : isHover ? 0.52 : 0.18}
                          roughness={0.5}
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
    </group>
  );
}
