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
  conferenceSpeakerSeatId?: string | null;
  conferenceSpeakerColor?: string;
  onSeatClick?: (seat: SeatSpec) => void;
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
  onSeatClick,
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
    </group>
  );
}
