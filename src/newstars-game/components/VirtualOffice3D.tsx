import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { computePath, type GridPoint } from "../pathfinding";
import { OFFICE_ROOMS, ROOM_MAP, SEAT_DEFS, getFloorElevationAt, getSeatExitPos, resolveWallCollision, type CircleObstacle, type RoomSpec, type SeatSpec } from "../rooms";
import type { AgentInfo } from "../types";
import type { FounderProp } from "./BoyAvatar3D";
import { AgentCharacter, PlayerAvatar, type BotOverrideGoal, type LiveBotState } from "./Characters";
import CampusEnvironment from "./CampusEnvironment";
import ExecutiveDualDesk3D from "./ExecutiveDualDesk3D";
import OfficeProps3D, { type BinCounts, type WasteTossEvent } from "./OfficeProps3D";
import Workstation3D from "./Workstation3D";
import { getRoomSignTexture, getWallScreenTexture } from "./screenTextures";

export type CameraViewMode = "overview" | "closeup" | "firstperson";
export type CoffeeActionPhase = "idle" | "to_bar" | "brewing" | "delivering";

export interface HandoffBeamEvent {
  id: string;
  fromKey: string;
  toKey: string;
  color: string;
  createdAt: number;
}

interface VirtualOffice3DProps {
  agents: AgentInfo[];
  selectedAgentKey: string | null;
  nearbyAgentKey: string | null;
  recommendedAgentKey?: string | null;
  activeStageRoom: string;
  waitingRooms?: string[];
  handoffBeams?: HandoffBeamEvent[];
  focusRoomKey: string | null;
  cameraView?: CameraViewMode;
  resetViewSeq?: number;
  mouseLookLocked?: boolean;
  virtualKeysRef?: React.MutableRefObject<Set<string>>;
  seatedSeat?: SeatSpec | null;
  handRaised?: boolean;
  activeProp?: FounderProp;
  propBadge?: string;
  actionSeq?: number;
  coffeePhase?: CoffeeActionPhase;
  binCounts?: Record<string, BinCounts>;
  tossEvent?: WasteTossEvent | null;
  tossRequestSeq?: number;
  presentationGathering?: boolean;
  presentationActive?: boolean;
  presentationZooming?: boolean;
  presentationSpeakerKey?: string;
  conferenceGathering?: boolean;
  conferenceActive?: boolean;
  conferenceSpeakerKey?: string;
  onMouseLookChange?: (active: boolean) => void;
  onSelectAgent: (agent: AgentInfo) => void;
  onNearbyAgentChange: (agent: AgentInfo | null) => void;
  onRoomChange: (room: RoomSpec | null) => void;
  onSeatClick?: (seat: SeatSpec) => void;
  onStandUp?: () => void;
  onServeCoffee?: () => void;
  onBinClick?: (room: RoomSpec, fromPos: [number, number, number]) => void;
}

function HandoffBeam({
  fromPos,
  toPos,
  color,
  createdAt,
}: {
  fromPos: [number, number, number];
  toPos: [number, number, number];
  color: string;
  createdAt: number;
}) {
  const orbRef = useRef<THREE.Mesh>(null);
  const { curve, lineObj } = useMemo(() => {
    const start = new THREE.Vector3(fromPos[0], 1.5, fromPos[2]);
    const end = new THREE.Vector3(toPos[0], 1.5, toPos[2]);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    mid.y += Math.max(2.6, start.distanceTo(end) * 0.22);
    const c = new THREE.QuadraticBezierCurve3(start, mid, end);
    const geo = new THREE.BufferGeometry().setFromPoints(c.getPoints(32));
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.72 });
    return { curve: c, lineObj: new THREE.Line(geo, mat) };
  }, [fromPos, toPos, color]);

  useEffect(() => {
    return () => {
      lineObj.geometry.dispose();
      (lineObj.material as THREE.Material).dispose();
    };
  }, [lineObj]);

  useFrame(() => {
    if (!orbRef.current) return;
    const age = (Date.now() - createdAt) / 1400;
    const t = age % 1;
    curve.getPoint(t, orbRef.current.position);
  });

  return (
    <group>
      <primitive object={lineObj} />
      <mesh ref={orbRef}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

/**
 * Live ground-plane communication link between the Founder and the bot they are
 * standing beside or actively chatting with, updating cleanly from live positions.
 */
function ConversationLink3D({
  playerPosRef,
  liveBotPosRef,
  agentKey,
  fallbackPos,
  color,
  activeChat,
}: {
  playerPosRef: React.MutableRefObject<{ x: number; z: number; yaw: number; moving: boolean }>;
  liveBotPosRef: React.MutableRefObject<Record<string, LiveBotState>>;
  agentKey: string;
  fallbackPos: [number, number, number];
  color: string;
  activeChat: boolean;
}) {
  const pulseRef = useRef<THREE.Mesh>(null);
  const lineObj = useMemo(() => {
    const pts = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: activeChat ? 0.85 : 0.42,
    });
    return new THREE.Line(geo, mat);
  }, [color, activeChat]);

  useEffect(() => {
    return () => {
      lineObj.geometry.dispose();
      (lineObj.material as THREE.Material).dispose();
    };
  }, [lineObj]);

  useFrame(({ clock }) => {
    const p = playerPosRef.current;
    const b = liveBotPosRef.current[agentKey] || { x: fallbackPos[0], z: fallbackPos[2] };
    const dist = Math.hypot(b.x - p.x, b.z - p.z);
    const visible = dist > 0.6 && dist < (activeChat ? 8.5 : 5.0);
    lineObj.visible = visible;
    if (pulseRef.current) pulseRef.current.visible = visible && activeChat;
    if (!visible) return;
    const pos = lineObj.geometry.getAttribute("position") as THREE.BufferAttribute;
    const py = getFloorElevationAt(p.x, p.z) + 0.055;
    const by = getFloorElevationAt(b.x, b.z) + 0.055;
    const midY = Math.max(py, by) + (activeChat ? 0.04 : 0.01);
    pos.setXYZ(0, p.x, py, p.z);
    pos.setXYZ(1, (p.x + b.x) * 0.5, midY, (p.z + b.z) * 0.5);
    pos.setXYZ(2, b.x, by, b.z);
    pos.needsUpdate = true;
    if (pulseRef.current && activeChat) {
      // Gentle ping-pong wave between founder & bot while conversing
      const u = 0.5 + Math.sin(clock.getElapsedTime() * 2.8) * 0.42;
      pulseRef.current.position.set(
        THREE.MathUtils.lerp(p.x, b.x, u),
        THREE.MathUtils.lerp(py, by, u) + 0.04,
        THREE.MathUtils.lerp(p.z, b.z, u)
      );
    }
  });

  return (
    <group>
      <primitive object={lineObj} />
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.075, 10, 10]} />
        <meshBasicMaterial color={color} transparent opacity={0.92} />
      </mesh>
    </group>
  );
}

function WallDisplay3D({
  roomKey,
  title,
  position,
  color,
  highlighted,
}: {
  roomKey: string;
  title: string;
  position: [number, number, number];
  color: string;
  highlighted: boolean;
}) {
  const screenTex = useMemo(
    () => getWallScreenTexture(roomKey, title, color, highlighted),
    [roomKey, title, color, highlighted]
  );

  return (
    <group position={position}>
      {/* Dual heavy VESA steel wall-mount brackets anchored straight into back wall */}
      <mesh position={[-1.05, 0, -0.09]}>
        <boxGeometry args={[0.14, 0.72, 0.14]} />
        <meshStandardMaterial color="#18181B" roughness={0.4} metalness={0.82} />
      </mesh>
      <mesh position={[1.05, 0, -0.09]}>
        <boxGeometry args={[0.14, 0.72, 0.14]} />
        <meshStandardMaterial color="#18181B" roughness={0.4} metalness={0.82} />
      </mesh>
      {/* Subtle accent bias backlight halo behind display */}
      <mesh position={[0, 0, -0.045]}>
        <planeGeometry args={[3.86, 1.98]} />
        <meshBasicMaterial color={color} transparent opacity={highlighted ? 0.34 : 0.18} />
      </mesh>
      {/* Outer anodized brushed-aluminum TV chassis & bezel */}
      <mesh>
        <boxGeometry args={[3.72, 1.88, 0.08]} />
        <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.85} />
      </mesh>
      {/* Metallic side accent trims */}
      <mesh position={[-1.86, 0, 0.01]}>
        <boxGeometry args={[0.025, 1.88, 0.09]} />
        <meshStandardMaterial color="#64748B" roughness={0.28} metalness={0.9} />
      </mesh>
      <mesh position={[1.86, 0, 0.01]}>
        <boxGeometry args={[0.025, 1.88, 0.09]} />
        <meshStandardMaterial color="#64748B" roughness={0.28} metalness={0.9} />
      </mesh>
      {/* High-res live procedural CanvasTexture OLED screen */}
      <mesh position={[0, 0.015, 0.044]}>
        <planeGeometry args={[3.56, 1.72]} />
        <meshStandardMaterial
          map={screenTex}
          emissive="#FFFFFF"
          emissiveMap={screenTex}
          emissiveIntensity={highlighted ? 1.15 : 0.85}
          roughness={0.14}
          metalness={0.08}
        />
      </mesh>
      {/* Bottom chin power LED */}
      <mesh position={[1.66, -0.9, 0.045]}>
        <boxGeometry args={[0.08, 0.018, 0.008]} />
        <meshBasicMaterial color={highlighted ? "#10B981" : "#38BDF8"} />
      </mesh>
      {/* Top conference webcam bar */}
      <mesh position={[0, 0.96, 0.03]}>
        <boxGeometry args={[0.42, 0.055, 0.06]} />
        <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.96, 0.062]}>
        <circleGeometry args={[0.014, 12]} />
        <meshBasicMaterial color="#22D3EE" />
      </mesh>
      {/* Lower matte acoustic soundbar */}
      <mesh position={[0, -1.03, 0.02]}>
        <boxGeometry args={[1.9, 0.1, 0.12]} />
        <meshStandardMaterial color="#1F2937" roughness={0.62} metalness={0.45} />
      </mesh>
      <mesh position={[0, -1.03, 0.082]}>
        <boxGeometry args={[1.72, 0.016, 0.006]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function RoomSign3D({
  title,
  position,
  color,
  highlighted,
}: {
  title: string;
  position: [number, number, number];
  color: string;
  highlighted: boolean;
}) {
  const signTex = useMemo(
    () => getRoomSignTexture(title, color, highlighted),
    [title, color, highlighted]
  );

  return (
    <group position={position} rotation={[-0.2, 0, 0]}>
      {/* Twin steel mounting posts anchoring flush into the top crown beam */}
      <mesh position={[-1.15, -0.31, -0.06]}>
        <boxGeometry args={[0.1, 0.22, 0.1]} />
        <meshStandardMaterial color="#1E293B" roughness={0.42} metalness={0.82} />
      </mesh>
      <mesh position={[1.15, -0.31, -0.06]}>
        <boxGeometry args={[0.1, 0.22, 0.1]} />
        <meshStandardMaterial color="#1E293B" roughness={0.42} metalness={0.82} />
      </mesh>
      {/* Brushed dark aluminum fascia backing housing */}
      <mesh>
        <boxGeometry args={[3.72, 0.54, 0.09]} />
        <meshStandardMaterial color="#111827" roughness={0.34} metalness={0.82} />
      </mesh>
      {/* Subtle accent halo behind plaque */}
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[3.84, 0.64]} />
        <meshBasicMaterial color={color} transparent opacity={highlighted ? 0.36 : 0.16} />
      </mesh>
      {/* Razor-sharp crisp CanvasTexture signage face (no numeric prefix, true 3D depth) */}
      <mesh position={[0, 0, 0.048]}>
        <planeGeometry args={[3.64, 0.5]} />
        <meshStandardMaterial
          map={signTex}
          emissive="#FFFFFF"
          emissiveMap={signTex}
          emissiveIntensity={highlighted ? 0.98 : 0.78}
          roughness={0.2}
          metalness={0.08}
        />
      </mesh>
    </group>
  );
}

function RoomMesh({
  room,
  highlighted,
  awaitingApproval,
  conferenceLive = false,
  conferenceSpeakerColor = "#22D3EE",
}: {
  room: RoomSpec;
  highlighted: boolean;
  awaitingApproval?: boolean;
  conferenceLive?: boolean;
  conferenceSpeakerColor?: string;
}) {
  const [w, d] = room.size;
  const [cx, , cz] = room.center;
  const wallH = 2.6;
  const glowRef = useRef<THREE.Mesh>(null);
  const holoRingRef = useRef<THREE.Group>(null);
  const gateRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (glowRef.current && room.isDelivery) {
      glowRef.current.rotation.y = t * 0.6;
    }
    if (holoRingRef.current && room.isConference) {
      holoRingRef.current.rotation.y = t * (conferenceLive ? 1.15 : 0.45);
      const pulse = conferenceLive ? 1 + Math.sin(t * 4.2) * 0.08 : 1;
      holoRingRef.current.scale.setScalar(pulse);
    }
    if (gateRef.current && awaitingApproval) {
      gateRef.current.rotation.y = t * 2.1;
      gateRef.current.position.y = 3.65 + Math.sin(t * 4) * 0.14;
    }
  });

  return (
    <group position={[cx, 0, cz]}>
      {/* Colored interior room floor pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial
          color={highlighted ? room.wallColor : room.floorColor}
          emissive={room.accent}
          emissiveIntensity={highlighted ? 0.12 : 0.04}
          roughness={0.74}
          metalness={0.12}
        />
      </mesh>

      {/* Glowing perimeter accent strips on all 4 edges */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, -d / 2 + 0.07]}>
        <planeGeometry args={[w, 0.14]} />
        <meshBasicMaterial color={room.accent} transparent opacity={highlighted ? 1 : 0.72} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, d / 2 - 0.07]}>
        <planeGeometry args={[w, 0.14]} />
        <meshBasicMaterial color={room.accent} transparent opacity={highlighted ? 1 : 0.72} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-w / 2 + 0.07, 0.025, 0]}>
        <planeGeometry args={[0.12, d]} />
        <meshBasicMaterial color={room.accent} transparent opacity={highlighted ? 0.9 : 0.56} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[w / 2 - 0.07, 0.025, 0]}>
        <planeGeometry args={[0.12, d]} />
        <meshBasicMaterial color={room.accent} transparent opacity={highlighted ? 0.9 : 0.56} />
      </mesh>

      {/* ── Solid Architectural Back Wall (colored + baseboard + top crown molding) ── */}
      <group position={[0, 0, -d / 2]}>
        <mesh position={[0, wallH / 2, 0]}>
          <boxGeometry args={[w, wallH, 0.24]} />
          <meshStandardMaterial color={room.wallColor} roughness={0.68} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.12, 0.04]}>
          <boxGeometry args={[w, 0.24, 0.28]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.55} />
        </mesh>
        <mesh position={[0, wallH + 0.08, 0]}>
          <boxGeometry args={[w + 0.18, 0.16, 0.34]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.48} />
        </mesh>
        <mesh position={[0, wallH - 0.22, 0.14]}>
          <boxGeometry args={[w - 0.4, 0.09, 0.04]} />
          <meshBasicMaterial color={room.accent} />
        </mesh>
      </group>

      {/* ── Solid Colored Left & Right Side Walls (wainscot + tinted glass window + open center doorway) ── */}
      {[-1, 1].map((side) => {
        const sx = (side * w) / 2;
        const segLen = (d - 2.6) / 2;
        return (
          <group key={side}>
            {[-1, 1].map((half) => {
              const sz = half * (1.3 + segLen / 2);
              return (
                <group key={half} position={[sx, 0, sz]}>
                  {/* Solid painted lower wall */}
                  <mesh position={[0, 0.72, 0]}>
                    <boxGeometry args={[0.22, 1.44, segLen]} />
                    <meshStandardMaterial color={room.wallColor} roughness={0.68} metalness={0.08} />
                  </mesh>
                  {/* Baseboard trim */}
                  <mesh position={[0, 0.1, 0]}>
                    <boxGeometry args={[0.26, 0.2, segLen + 0.02]} />
                    <meshStandardMaterial color="#E2E8F0" roughness={0.55} />
                  </mesh>
                  {/* Middle window sill rail */}
                  <mesh position={[0, 1.48, 0]}>
                    <boxGeometry args={[0.28, 0.1, segLen + 0.04]} />
                    <meshStandardMaterial color="#F1F5F9" roughness={0.45} />
                  </mesh>
                  {/* Colored translucent glass upper window pane */}
                  <mesh position={[0, 2.02, 0]}>
                    <boxGeometry args={[0.08, 0.96, segLen - 0.12]} />
                    <meshStandardMaterial
                      color={room.accent}
                      emissive={room.accent}
                      emissiveIntensity={0.14}
                      transparent
                      opacity={0.42}
                      roughness={0.18}
                      metalness={0.4}
                    />
                  </mesh>
                  {/* Top crown beam */}
                  <mesh position={[0, wallH - 0.04, 0]}>
                    <boxGeometry args={[0.28, 0.18, segLen + 0.06]} />
                    <meshStandardMaterial color="#F1F5F9" roughness={0.48} />
                  </mesh>
                </group>
              );
            })}
          </group>
        );
      })}

      {/* ── Low Colored Front Half-Walls flanking wide 3.8m open doorway (keeps camera view clear!) ── */}
      {[-1, 1].map((side) => {
        const segW = (w - 3.8) / 2;
        const fx = side * (1.9 + segW / 2);
        return (
          <group key={`front-${side}`} position={[fx, 0, d / 2]}>
            <mesh position={[0, 0.36, 0]}>
              <boxGeometry args={[segW, 0.72, 0.22]} />
              <meshStandardMaterial color={room.wallColor} roughness={0.68} metalness={0.08} />
            </mesh>
            <mesh position={[0, 0.76, 0]}>
              <boxGeometry args={[segW + 0.06, 0.1, 0.28]} />
              <meshStandardMaterial color="#F1F5F9" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[segW + 0.02, 0.2, 0.26]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.55} />
            </mesh>
          </group>
        );
      })}

      {/* ── 4 Crisp White-Slate Corner Structural Columns ── */}
      {[
        [-w / 2, -d / 2],
        [w / 2, -d / 2],
        [-w / 2, d / 2],
        [w / 2, d / 2],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, (pz > 0 ? 0.92 : wallH + 0.18) / 2, pz]}>
          <boxGeometry args={[0.3, pz > 0 ? 0.92 : wallH + 0.18, 0.3]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.45} metalness={0.2} />
        </mesh>
      ))}

      {/* Architectural top-wall fascia sign (mounted right above the back wall, zero overlap with agents) */}
      <RoomSign3D
        title={room.shortTitle}
        position={[0, wallH + 0.42, -d / 2 + 0.06]}
        color={room.accent}
        highlighted={highlighted}
      />

      {/* Specialized room furniture */}
      {room.isConference && (
        <group>
          {/* Sculpted circular conference table with glowing rim */}
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[1.9, 1.5, 0.14, 36]} />
            <meshStandardMaterial color="#272A3A" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.55, 0.72, 0.4, 24]} />
            <meshStandardMaterial color="#18181B" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.525, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.76, 1.88, 36]} />
            <meshBasicMaterial color={conferenceLive ? conferenceSpeakerColor : "#A855F7"} transparent opacity={conferenceLive ? 0.9 : 0.48} />
          </mesh>
          {/* Emitter pad + pulsing dual-ring holographic project core */}
          <mesh position={[0, 0.53, 0]}>
            <cylinderGeometry args={[0.42, 0.46, 0.03, 24]} />
            <meshStandardMaterial color="#1E293B" emissive={conferenceLive ? conferenceSpeakerColor : "#22D3EE"} emissiveIntensity={conferenceLive ? 0.85 : 0.3} metalness={0.7} roughness={0.2} />
          </mesh>
          <group ref={holoRingRef} position={[0, 1.0, 0]}>
            <mesh>
              <octahedronGeometry args={[0.28, 0]} />
              <meshStandardMaterial
                color={conferenceLive ? conferenceSpeakerColor : "#A855F7"}
                emissive={conferenceLive ? conferenceSpeakerColor : "#22D3EE"}
                emissiveIntensity={conferenceLive ? 1.25 : 0.85}
                wireframe
              />
            </mesh>
            <mesh rotation={[Math.PI / 2.2, 0.4, 0]}>
              <torusGeometry args={[0.56, 0.014, 8, 36]} />
              <meshBasicMaterial color={conferenceLive ? conferenceSpeakerColor : "#22D3EE"} transparent opacity={0.82} />
            </mesh>
            <mesh rotation={[-Math.PI / 3, 0.8, 0]}>
              <torusGeometry args={[0.42, 0.012, 8, 32]} />
              <meshBasicMaterial color="#C084FC" transparent opacity={0.72} />
            </mesh>
          </group>
        </group>
      )}

      {room.isPresentation && (
        <group>
          {/* Elevated glowing demo stage (plush theater benches rendered in OfficeProps3D) */}
          <mesh position={[0, 0.12, -1.6]}>
            <boxGeometry args={[6.8, 0.24, 2.5]} />
            <meshStandardMaterial color="#2B241A" emissive="#F59E0B" emissiveIntensity={0.08} roughness={0.55} metalness={0.25} />
          </mesh>
          {/* Glowing amber front stage edge LED strip */}
          <mesh position={[0, 0.23, -0.34]}>
            <boxGeometry args={[6.8, 0.03, 0.04]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
          {/* Sculpted presenter lectern podium with angled top & gooseneck microphone */}
          <group position={[2.1, 0.24, -1.3]}>
            {/* Weighted base plate */}
            <mesh position={[0, 0.03, 0]}>
              <boxGeometry args={[0.64, 0.06, 0.52]} />
              <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.8} />
            </mesh>
            {/* Tapered walnut pedestal column */}
            <mesh position={[0, 0.48, 0]}>
              <boxGeometry args={[0.48, 0.84, 0.36]} />
              <meshStandardMaterial color="#4A3220" roughness={0.45} metalness={0.2} />
            </mesh>
            {/* Front glowing amber accent trim */}
            <mesh position={[0, 0.5, 0.185]}>
              <boxGeometry args={[0.36, 0.04, 0.015]} />
              <meshBasicMaterial color="#F59E0B" />
            </mesh>
            {/* Angled presenter reading desk top */}
            <mesh position={[0, 0.92, 0.02]} rotation={[0.2, 0, 0]}>
              <boxGeometry args={[0.66, 0.045, 0.48]} />
              <meshStandardMaterial color="#27272A" roughness={0.36} metalness={0.65} />
            </mesh>
            {/* Gooseneck microphone */}
            <mesh position={[-0.18, 1.06, -0.08]} rotation={[0.35, 0, -0.15]}>
              <cylinderGeometry args={[0.008, 0.01, 0.26, 8]} />
              <meshStandardMaterial color="#09090B" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[-0.15, 1.18, -0.03]}>
              <sphereGeometry args={[0.022, 10, 10]} />
              <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.4} metalness={0.7} roughness={0.25} />
            </mesh>
          </group>
        </group>
      )}

      {room.isDelivery && (
        <group>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[2.1, 2.3, 0.36, 32]} />
            <meshStandardMaterial color="#18181F" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh ref={glowRef} position={[0, 1.5, 0]}>
            <icosahedronGeometry args={[0.68, 0]} />
            <meshStandardMaterial
              color="#2DD4BF"
              emissive="#22D3EE"
              emissiveIntensity={0.6}
              metalness={0.9}
              roughness={0.12}
              wireframe
            />
          </mesh>
        </group>
      )}

      {room.hasHoloBoard && room.key !== "reception" && (
        <WallDisplay3D
          roomKey={room.key}
          title={room.title}
          position={[0, 1.56, -d / 2 + 0.22]}
          color={room.accent}
          highlighted={highlighted}
        />
      )}

      {/* Floating Amber Approval Gate Beacon when a stage requires HITL sign-off */}
      {awaitingApproval && (
        <mesh ref={gateRef} position={[0, 3.65, 0]}>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.2} />
        </mesh>
      )}
    </group>
  );
}

function OfficeSceneContent({
  agents,
  selectedAgentKey,
  nearbyAgentKey,
  recommendedAgentKey = null,
  activeStageRoom,
  waitingRooms = [],
  handoffBeams = [],
  focusRoomKey,
  cameraView = "overview",
  resetViewSeq = 0,
  mouseLookLocked = false,
  virtualKeysRef,
  seatedSeat = null,
  handRaised = false,
  activeProp = "none",
  propBadge = "",
  actionSeq = 0,
  coffeePhase = "idle",
  binCounts = {},
  tossEvent = null,
  tossRequestSeq = 0,
  presentationGathering = false,
  presentationActive = false,
  presentationZooming = false,
  presentationSpeakerKey = "ceo",
  conferenceGathering = false,
  conferenceActive = false,
  conferenceSpeakerKey = "ceo",
  onMouseLookChange,
  onSelectAgent,
  onNearbyAgentChange,
  onRoomChange,
  onSeatClick,
  onStandUp,
  onServeCoffee,
  onBinClick,
}: VirtualOffice3DProps) {
  const { camera, gl } = useThree();
  const keysRef = useRef<Set<string>>(new Set());
  const playerRef = useRef({ x: 0, z: -12.2, yaw: Math.PI, moving: false });
  const playerLookYawRef = useRef(0);
  const liveBotPosRef = useRef<Record<string, LiveBotState>>({});
  const getBotCircles = (): CircleObstacle[] =>
    Object.values(liveBotPosRef.current)
      .filter((b) => !b.seated)
      .map((b) => ({ x: b.x, z: b.z, r: 0.42 }));
  const playerPathRef = useRef<GridPoint[]>([]);
  const walkRingRef = useRef<THREE.Mesh>(null);
  const floorDownRef = useRef<{ x: number; y: number } | null>(null);
  const orbitRef = useRef({ yaw: 0, pitch: 0.58, fpPitch: 0, fpFov: 68, dist: 14.5, dragging: false, lastX: 0, lastY: 0 });
  const viewRef = useRef<CameraViewMode>(cameraView);
  const mouseLookRef = useRef<boolean>(mouseLookLocked);
  const onMouseLookRef = useRef(onMouseLookChange);
  const lastRoomRef = useRef<string>("");
  const lastNearbyRef = useRef<string>("");
  const lastNearbySwitchAtRef = useRef<number>(0);
  const [seatedMap, setSeatedMap] = useState<Record<string, boolean>>({});
  const handleSeatedChange = useCallback((agentKey: string, seated: boolean) => {
    setSeatedMap((prev) => (prev[agentKey] === seated ? prev : { ...prev, [agentKey]: seated }));
  }, []);

  const agentsRef = useRef<AgentInfo[]>(agents);
  const selectedAgentKeyRef = useRef<string | null>(selectedAgentKey);
  const recommendedAgentKeyRef = useRef<string | null>(recommendedAgentKey);
  const activeSeatGoalsRef = useRef<Record<string, BotOverrideGoal>>({});
  const onNearbyRef = useRef(onNearbyAgentChange);
  const onSelectRef = useRef(onSelectAgent);
  const seatedSeatRef = useRef<SeatSpec | null>(seatedSeat);
  const presentationGatheringRef = useRef<boolean>(presentationGathering);
  const presentationActiveRef = useRef<boolean>(presentationActive);
  const presentationZoomingRef = useRef<boolean>(presentationZooming);
  const conferenceGatheringRef = useRef<boolean>(conferenceGathering);
  const conferenceActiveRef = useRef<boolean>(conferenceActive);
  const conferenceSpeakerRef = useRef<string>(conferenceSpeakerKey);
  const onStandUpRef = useRef(onStandUp);
  useEffect(() => {
    agentsRef.current = agents;
  }, [agents]);
  useEffect(() => {
    selectedAgentKeyRef.current = selectedAgentKey;
  }, [selectedAgentKey]);
  useEffect(() => {
    recommendedAgentKeyRef.current = recommendedAgentKey;
  }, [recommendedAgentKey]);
  useEffect(() => {
    onMouseLookRef.current = onMouseLookChange;
    onStandUpRef.current = onStandUp;
  }, [onMouseLookChange, onStandUp]);
  useEffect(() => {
    presentationGatheringRef.current = presentationGathering;
  }, [presentationGathering]);
  useEffect(() => {
    presentationActiveRef.current = presentationActive;
  }, [presentationActive]);
  useEffect(() => {
    presentationZoomingRef.current = presentationZooming;
  }, [presentationZooming]);
  useEffect(() => {
    conferenceGatheringRef.current = conferenceGathering;
  }, [conferenceGathering]);
  useEffect(() => {
    conferenceActiveRef.current = conferenceActive;
  }, [conferenceActive]);
  useEffect(() => {
    conferenceSpeakerRef.current = conferenceSpeakerKey;
  }, [conferenceSpeakerKey]);
  const prevSeatRef = useRef<SeatSpec | null>(null);
  useEffect(() => {
    const prev = prevSeatRef.current;
    prevSeatRef.current = seatedSeat;
    seatedSeatRef.current = seatedSeat;
    if (seatedSeat) {
      playerPathRef.current = [];
      playerRef.current.x = seatedSeat.pos[0];
      playerRef.current.z = seatedSeat.pos[2];
      playerRef.current.yaw = seatedSeat.yaw;
      playerRef.current.moving = false;
    } else if (prev) {
      // Step cleanly out clear of the chair or sofa bench so the founder is never trapped in colliders
      const [exitX, exitZ] = getSeatExitPos(prev);
      playerRef.current.x = exitX;
      playerRef.current.z = exitZ;
      playerRef.current.moving = false;
    }
  }, [seatedSeat]);

  const tryLockPointer = (dom: HTMLCanvasElement) => {
    try {
      const res = dom.requestPointerLock?.() as unknown as Promise<void> | undefined;
      if (res && typeof res.catch === "function") {
        res.catch(() => {});
      }
    } catch {
      // Browser may block programmatic lock; fallback drag-to-look stays active
    }
  };

  const tryUnlockPointer = () => {
    try {
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    mouseLookRef.current = mouseLookLocked;
    const dom = gl.domElement;
    if (mouseLookLocked && (viewRef.current === "closeup" || viewRef.current === "firstperson")) {
      tryLockPointer(dom);
    } else {
      tryUnlockPointer();
    }
  }, [mouseLookLocked, cameraView, gl]);

  useEffect(() => {
    viewRef.current = cameraView;
    const o = orbitRef.current;
    if (cameraView === "overview") {
      o.dist = Math.max(o.dist, 14.5);
      o.pitch = THREE.MathUtils.clamp(o.pitch, 0.45, 0.72);
      tryUnlockPointer();
    } else if (cameraView === "closeup") {
      // Very tight over-the-shoulder role-play view so screens, PC, and bots fill the frame
      o.dist = 1.55;
      o.pitch = 0.14;
    } else {
      o.fpPitch = 0;
      o.fpFov = 68;
    }
  }, [cameraView]);
  // Restore exact default camera angle, zoom, and eye pitch when user clicks Reset / presses [R]
  useEffect(() => {
    if (resetViewSeq === 0) return;
    const o = orbitRef.current;
    o.yaw = 0;
    o.pitch = 0.58;
    o.fpPitch = 0;
    o.fpFov = 68;
    o.dist = 14.5;
  }, [resetViewSeq]);
  useEffect(() => {
    onNearbyRef.current = onNearbyAgentChange;
    onSelectRef.current = onSelectAgent;
  }, [onNearbyAgentChange, onSelectAgent]);

  // Keyboard WASD + Arrow movement + [E] to talk to whichever bot is nearest
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      if (k === "e" && lastNearbyRef.current) {
        const nearest = agentsRef.current.find((a) => a.agent_key === lastNearbyRef.current);
        if (nearest) {
          onSelectRef.current(nearest);
        }
        return;
      }
      keysRef.current.add(k);
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // Pointer-Lock free mouse-look in Close-Up/First-Person + drag orbit fallback + wheel zoom
  useEffect(() => {
    const dom = gl.domElement;
    const applyLookDelta = (dx: number, dy: number) => {
      const dragSens = viewRef.current === "firstperson" ? 0.0042 : 0.0048;
      orbitRef.current.yaw -= dx * dragSens;
      if (viewRef.current === "firstperson") {
        // Look freely up at wall screens or straight down at keyboard & PC tower
        orbitRef.current.fpPitch = THREE.MathUtils.clamp(orbitRef.current.fpPitch - dy * 0.0042, -0.85, 0.85);
      } else {
        const minPitch = viewRef.current === "closeup" ? -0.08 : 0.18;
        orbitRef.current.pitch = THREE.MathUtils.clamp(orbitRef.current.pitch + dy * 0.0042, minPitch, 1.18);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (mouseLookRef.current && (viewRef.current === "closeup" || viewRef.current === "firstperson") && document.pointerLockElement !== dom) {
        tryLockPointer(dom);
      }
      orbitRef.current.dragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
    };
    const onMove = (e: MouseEvent) => {
      if (document.pointerLockElement === dom) {
        applyLookDelta(e.movementX, e.movementY);
        return;
      }
      if (!orbitRef.current.dragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      applyLookDelta(dx, dy);
    };
    const onUp = () => {
      orbitRef.current.dragging = false;
    };
    const onPointerLockChange = () => {
      // Esc natively exits Pointer Lock — sync back to normal cursor state immediately
      if (document.pointerLockElement !== dom && mouseLookRef.current) {
        mouseLookRef.current = false;
        onMouseLookRef.current?.(false);
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (viewRef.current === "firstperson") {
        // Scroll wheel in First-Person zooms/leans right up to screens (FOV 68 -> 32)
        orbitRef.current.fpFov = THREE.MathUtils.clamp(orbitRef.current.fpFov + e.deltaY * 0.04, 32, 76);
        return;
      }
      const minDist = viewRef.current === "closeup" ? 0.9 : 1.5;
      const maxDist = viewRef.current === "closeup" ? 4.8 : 46;
      orbitRef.current.dist = THREE.MathUtils.clamp(orbitRef.current.dist + e.deltaY * 0.01, minDist, maxDist);
    };
    dom.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("pointerlockchange", onPointerLockChange);
    dom.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      dom.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      dom.removeEventListener("wheel", onWheel);
      tryUnlockPointer();
    };
  }, [gl]);

  // Smooth teleport when user selects a room quick-jump button
  useEffect(() => {
    if (!focusRoomKey) return;
    const room = ROOM_MAP[focusRoomKey];
    if (room) {
      playerPathRef.current = [];
      const [rx, rz] = resolveWallCollision(room.center[0], room.center[2] + 2.2, room.center[0], room.center[2], 0.42, getBotCircles());
      playerRef.current.x = rx;
      playerRef.current.z = rz;
      playerRef.current.moving = false;
    }
  }, [focusRoomKey]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const keys = keysRef.current;
    const vkeys = virtualKeysRef?.current;
    const held = (k: string) => keys.has(k) || Boolean(vkeys?.has(k));
    let mx = 0;
    let mz = 0;
    if (held("w") || held("arrowup")) mz -= 1;
    if (held("s") || held("arrowdown")) mz += 1;
    if (held("a") || held("arrowleft")) mx -= 1;
    if (held("d") || held("arrowright")) mx += 1;

    const p = playerRef.current;
    const activeSeat = seatedSeatRef.current;
    if (
      activeSeat &&
      (presentationGatheringRef.current ||
        presentationActiveRef.current ||
        presentationZoomingRef.current ||
        conferenceGatheringRef.current ||
        conferenceActiveRef.current)
    ) {
      p.x = activeSeat.pos[0];
      p.z = activeSeat.pos[2];
      p.yaw = activeSeat.yaw;
      p.moving = false;
    } else if (mx !== 0 || mz !== 0) {
      if (activeSeat) {
        const [exitX, exitZ] = getSeatExitPos(activeSeat);
        p.x = exitX;
        p.z = exitZ;
        seatedSeatRef.current = null;
        onStandUpRef.current?.();
      }
      // Manual keyboard/touch input immediately overrides click-to-walk path
      playerPathRef.current = [];
      const len = Math.hypot(mx, mz);
      mx /= len;
      mz /= len;
      // Move relative to camera yaw
      const sin = Math.sin(orbitRef.current.yaw);
      const cos = Math.cos(orbitRef.current.yaw);
      const wx = mx * cos + mz * sin;
      const wz = -mx * sin + mz * cos;
      const speed = 7.5;
      const desiredX = p.x + wx * speed * dt;
      const desiredZ = p.z + wz * speed * dt;
      const [nx, nz] = resolveWallCollision(desiredX, desiredZ, p.x, p.z, 0.42, getBotCircles());
      p.moving = Math.hypot(nx - p.x, nz - p.z) > 0.001;
      p.x = nx;
      p.z = nz;
      const desiredYaw = Math.atan2(wx, wz);
      const yDiff = Math.atan2(Math.sin(desiredYaw - p.yaw), Math.cos(desiredYaw - p.yaw));
      p.yaw += yDiff * Math.min(1, 14 * dt);
    } else if (activeSeat) {
      p.x = activeSeat.pos[0];
      p.z = activeSeat.pos[2];
      p.yaw = activeSeat.yaw;
      p.moving = false;
    } else if (playerPathRef.current.length > 0) {
      const wp = playerPathRef.current[0];
      const dx = wp[0] - p.x;
      const dz = wp[1] - p.z;
      const dist = Math.hypot(dx, dz);
      const speed = 7.2;
      if (dist > 0.05) {
        const step = Math.min(speed * dt, dist);
        const [nx, nz] = resolveWallCollision(p.x + (dx / dist) * step, p.z + (dz / dist) * step, p.x, p.z, 0.42, getBotCircles());
        p.moving = Math.hypot(nx - p.x, nz - p.z) > 0.001;
        p.x = nx;
        p.z = nz;
        p.yaw = Math.atan2(dx, dz);
      }
      if (dist <= 0.35) {
        playerPathRef.current.shift();
      }
    } else {
      p.moving = false;
    }

    if (walkRingRef.current) {
      const lastWp = playerPathRef.current[playerPathRef.current.length - 1];
      walkRingRef.current.visible = Boolean(lastWp);
      if (lastWp) {
        walkRingRef.current.position.set(lastWp[0], 0.05, lastWp[1]);
      }
    }

    // Room detection callback
    const room = OFFICE_ROOMS.find((r) => {
      const hw = r.size[0] / 2;
      const hd = r.size[1] / 2;
      return p.x >= r.center[0] - hw && p.x <= r.center[0] + hw && p.z >= r.center[2] - hd && p.z <= r.center[2] + hd;
    }) || null;
    const rk = room?.key || "";
    if (rk !== lastRoomRef.current) {
      lastRoomRef.current = rk;
      onRoomChange(room);
    }

    // Stable proximity detection with hysteresis, cooldown & tie-breaking:
    // prevents Siva <-> Sarika (and other equidistant desk pairs) from ping-ponging
    // when a bot steps sideways out of a chair to greet the founder.
    const ENTER_DIST = 4.25;
    const KEEP_DIST = 5.05;
    const SWITCH_MARGIN = 0.85;
    const SWITCH_COOLDOWN_MS = 450;
    const nowMs = performance.now();

    const anchorDist = (ag: AgentInfo) => {
      const live = liveBotPosRef.current[ag.agent_key];
      const hasOverride = Boolean(activeSeatGoalsRef.current[ag.agent_key]);
      const bx = hasOverride && live ? live.x : ag.target_pos[0];
      const bz = hasOverride && live ? live.z : ag.target_pos[2];
      return Math.hypot(bx - p.x, bz - p.z);
    };

    const currentNearbyAg = lastNearbyRef.current
      ? agentsRef.current.find((a) => a.agent_key === lastNearbyRef.current) || null
      : null;
    const currentDist = currentNearbyAg ? anchorDist(currentNearbyAg) : Infinity;

    let bestAgent: AgentInfo | null = null;
    let bestScore = Infinity;
    let bestDist = Infinity;
    const recKey = recommendedAgentKeyRef.current;

    for (const ag of agentsRef.current) {
      const d = anchorDist(ag);
      if (d >= ENTER_DIST) continue;
      const tieBonus =
        ag.agent_key === lastNearbyRef.current
          ? -0.25
          : ag.agent_key === recKey
            ? -0.18
            : 0;
      const score = d + tieBonus;
      if (score < bestScore) {
        bestScore = score;
        bestDist = d;
        bestAgent = ag;
      }
    }

    let nextNearby: AgentInfo | null = currentNearbyAg;
    if (!currentNearbyAg || currentDist > KEEP_DIST) {
      nextNearby = bestAgent;
    } else if (
      bestAgent &&
      bestAgent.agent_key !== currentNearbyAg.agent_key &&
      bestDist < currentDist - SWITCH_MARGIN &&
      nowMs - lastNearbySwitchAtRef.current >= SWITCH_COOLDOWN_MS
    ) {
      nextNearby = bestAgent;
    }

    const nk = nextNearby?.agent_key || "";
    if (nk !== lastNearbyRef.current) {
      lastNearbyRef.current = nk;
      lastNearbySwitchAtRef.current = nowMs;
      onNearbyRef.current(nextNearby);
    }

    // Mutual face-to-face eye contact: when standing idle beside the locked nearby/selected bot,
    // smoothly rotate the founder body & head to face them with a small dead-zone against micro-jitter.
    const focusKey = selectedAgentKeyRef.current;
    const focusAg = focusKey
      ? agentsRef.current.find((a) => a.agent_key === focusKey) || null
      : nextNearby;
    if (!p.moving && !activeSeat && focusAg) {
      const live = liveBotPosRef.current[focusAg.agent_key];
      const bx = live ? live.x : focusAg.target_pos[0];
      const bz = live ? live.z : focusAg.target_pos[2];
      const dx = bx - p.x;
      const dz = bz - p.z;
      const fDist = Math.hypot(dx, dz);
      const maxFaceDist = focusKey ? 7.5 : 5.05;
      if (fDist > 0.35 && fDist < maxFaceDist) {
        const desiredYaw = Math.atan2(dx, dz);
        const yDiff = Math.atan2(Math.sin(desiredYaw - p.yaw), Math.cos(desiredYaw - p.yaw));
        if (Math.abs(yDiff) > 0.03) {
          p.yaw += yDiff * Math.min(1, 7.5 * dt);
        }
        playerLookYawRef.current = THREE.MathUtils.clamp(yDiff, -0.58, 0.58);
      } else {
        playerLookYawRef.current = 0;
      }
    } else {
      playerLookYawRef.current = 0;
    }

    // Frame-rate independent smooth camera (Theater Audience POV / Overview / Close-Up / First-Person)
    const o = orbitRef.current;
    const smooth = 1 - Math.exp(-9 * dt);
    const mode = viewRef.current;
    if (conferenceGatheringRef.current) {
      // Wide roundtable overview showing all 5 leads pulling up chairs around the holographic table
      const targetCam = new THREE.Vector3(0, 5.2, 4.4);
      const lookTarget = new THREE.Vector3(0, 0.75, -2.0);
      camera.position.lerp(targetCam, 1 - Math.exp(-4.2 * dt));
      camera.lookAt(lookTarget);
      if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - 50) > 0.2) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 50, 1 - Math.exp(-4.5 * dt));
        camera.updateProjectionMatrix();
      }
    } else if (conferenceActiveRef.current) {
      // Dynamic face-to-face speaker pan keeping the roundtable clearly visible above the bottom drawer
      const spKey = conferenceSpeakerRef.current;
      const spAg = agentsRef.current.find((a) => a.agent_key === spKey);
      const spGoal = spAg ? activeSeatGoals[spAg.agent_key] : null;
      const spX = spGoal ? spGoal.x : 0;
      const spZ = spGoal ? spGoal.z : -4.4;
      const ang = Math.atan2(spX, spZ + 2);
      // Camera sits slightly opposite the active speaker so their face is framed cleanly across the table
      const camX = -Math.sin(ang) * 4.8;
      const camZ = -2.0 - Math.cos(ang) * 4.8;
      camera.position.lerp(new THREE.Vector3(camX, 2.85, camZ), 1 - Math.exp(-2.8 * dt));
      camera.lookAt(new THREE.Vector3(spX * 0.45, 0.45, -2.0 + (spZ + 2) * 0.45));
      if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - 48) > 0.2) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 48, 1 - Math.exp(-4 * dt));
        camera.updateProjectionMatrix();
      }
    } else if (presentationGatheringRef.current) {
      // Wide auditorium shot so the founder watches all 13 bots stream down the aisle & sit down
      const targetCam = new THREE.Vector3(-11, 5.4, 29.0);
      const lookTarget = new THREE.Vector3(-11, 0.85, 22.0);
      camera.position.lerp(targetCam, 1 - Math.exp(-4.2 * dt));
      camera.lookAt(lookTarget);
      if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - 52) > 0.2) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 52, 1 - Math.exp(-4.5 * dt));
        camera.updateProjectionMatrix();
      }
    } else if (presentationZoomingRef.current || presentationActiveRef.current) {
      const zooming = presentationZoomingRef.current;
      // Dolly straight into the Product Presentation Room's back-wall OLED display like a movie
      const targetCam = new THREE.Vector3(-11, 1.56, zooming ? 19.82 : 20.4);
      const lookTarget = new THREE.Vector3(-11, 1.56, 17.72);
      const targetFov = zooming ? 38 : 44;
      camera.position.lerp(targetCam, 1 - Math.exp(-(zooming ? 3.8 : 5.2) * dt));
      camera.lookAt(lookTarget);
      if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - targetFov) > 0.2) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-4.5 * dt));
        camera.updateProjectionMatrix();
      }
    } else if (mode === "firstperson") {
      const eyePos = new THREE.Vector3(p.x, 1.48, p.z);
      camera.position.lerp(eyePos, 1 - Math.exp(-16 * dt));
      const lookX = p.x - Math.sin(o.yaw) * Math.cos(o.fpPitch) * 6;
      const lookY = 1.48 + Math.sin(o.fpPitch) * 6;
      const lookZ = p.z - Math.cos(o.yaw) * Math.cos(o.fpPitch) * 6;
      camera.lookAt(lookX, lookY, lookZ);
      if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - o.fpFov) > 0.15) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, o.fpFov, smooth);
        camera.updateProjectionMatrix();
      }
    } else {
      const shoulder = mode === "closeup" ? 0.34 : 0;
      const cosY = Math.cos(o.yaw);
      const sinY = Math.sin(o.yaw);
      const focusY = mode === "closeup" ? 1.24 : 1.1;
      const targetX = p.x + sinY * Math.cos(o.pitch) * o.dist + cosY * shoulder;
      const targetY = (mode === "closeup" ? 1.28 : 1.6) + Math.sin(o.pitch) * o.dist;
      const targetZ = p.z + cosY * Math.cos(o.pitch) * o.dist - sinY * shoulder;
      camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), smooth);
      camera.lookAt(p.x + cosY * shoulder * 0.25 - sinY * (mode === "closeup" ? 1.2 : 0), focusY, p.z - sinY * shoulder * 0.25 - cosY * (mode === "closeup" ? 1.2 : 0));
      const targetFov = mode === "closeup" ? 58 : 48;
      if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - targetFov) > 0.2) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, smooth);
        camera.updateProjectionMatrix();
      }
    }
  });

  // Assign all 13 bots to the Presentation Room cinema sofas + stage lectern when presentation starts
  const presGoals = useMemo<Record<string, BotOverrideGoal>>(() => {
    if (!presentationGathering && !presentationZooming && !presentationActive) return {};
    const goals: Record<string, BotOverrideGoal> = {};
    const presSofas = SEAT_DEFS.filter((s) => s.roomKey === "presentation");
    const founderSofaId = seatedSeat?.roomKey === "presentation" ? seatedSeat.id : presSofas[0]?.id;
    const openSlots: { x: number; y: number; z: number; yaw: number; seated: boolean }[] = [];
    for (const sofa of presSofas) {
      const offsets = sofa.id === founderSofaId ? [-0.72, 0.72] : [-0.68, 0, 0.68];
      for (const ox of offsets) {
        openSlots.push({ x: sofa.pos[0] + ox, y: 0.06, z: sofa.pos[2], yaw: Math.PI, seated: true });
      }
    }
    const activeKey = presentationSpeakerKey || "ceo";
    const speaker = agents.find((a) => a.agent_key === activeKey) || agents[0];
    const coHostKey = activeKey === "cofounder" ? "ceo" : "cofounder";
    const coHost = agents.find((a) => a.agent_key === coHostKey && a.agent_key !== speaker?.agent_key) || null;
    if (speaker) {
      goals[speaker.agent_key] = {
        x: -11 + 2.1,
        y: 0.24,
        z: 22 - 1.92,
        yaw: 0,
        seated: false,
        talking: true,
        rush: presentationGathering,
      };
    }
    if (coHost) {
      goals[coHost.agent_key] = {
        x: -11 - 2.0,
        y: 0.24,
        z: 22 - 1.65,
        yaw: 0,
        seated: false,
        talking: false,
        rush: presentationGathering,
      };
    }
    const audience = agents.filter((a) => a.agent_key !== speaker?.agent_key && a.agent_key !== coHost?.agent_key);
    audience.forEach((ag, i) => {
      const slot = openSlots[i];
      if (slot) {
        goals[ag.agent_key] = { ...slot, rush: presentationGathering };
      }
    });
    return goals;
  }, [presentationGathering, presentationZooming, presentationActive, seatedSeat, agents, presentationSpeakerKey]);

  // Assign 5 core leadership leads to the 5 open Conference Hall chairs around the founder
  const confSeatsInfo = useMemo(() => {
    if (!conferenceGathering && !conferenceActive) {
      return { goals: {} as Record<string, BotOverrideGoal>, speakerSeatId: null as string | null, speakerColor: "#22D3EE" };
    }
    const confSeats = SEAT_DEFS.filter((s) => s.roomKey === "conference");
    const founderSeatId = seatedSeat?.roomKey === "conference" ? seatedSeat.id : confSeats[1]?.id;
    const openSeats = confSeats.filter((s) => s.id !== founderSeatId);
    const leadOrder = ["ceo", "cofounder", "ba", "researcher", "architect"];
    const leads = leadOrder
      .map((k) => agents.find((a) => a.agent_key === k))
      .filter((a): a is AgentInfo => Boolean(a));
    // Fill any missing lead slot if project roster differs
    for (const ag of agents) {
      if (leads.length >= openSeats.length) break;
      if (!leads.some((l) => l.agent_key === ag.agent_key)) leads.push(ag);
    }
    const goals: Record<string, BotOverrideGoal> = {};
    let speakerSeatId: string | null = null;
    let speakerColor = "#22D3EE";
    leads.slice(0, openSeats.length).forEach((ag, i) => {
      const seat = openSeats[i];
      const isSpeaker = conferenceActive && ag.agent_key === conferenceSpeakerKey;
      if (isSpeaker) {
        speakerSeatId = seat.id;
        speakerColor = ag.accent_color || "#22D3EE";
      }
      goals[ag.agent_key] = {
        x: seat.pos[0],
        y: 0,
        z: seat.pos[2],
        yaw: seat.yaw,
        seated: true,
        talking: isSpeaker,
        rush: conferenceGathering,
      };
    });
    return { goals, speakerSeatId, speakerColor };
  }, [conferenceGathering, conferenceActive, seatedSeat, agents, conferenceSpeakerKey]);

  const [coffeeTarget, setCoffeeTarget] = useState<{ x: number; z: number; yaw: number }>({
    x: -2.2,
    z: -13.5,
    yaw: 0,
  });

  useEffect(() => {
    if (coffeePhase !== "delivering") return;
    const px = playerRef.current.x;
    const pz = playerRef.current.z;
    const inCabin = px >= -5.5 && px <= 5.5 && pz >= -18.5 && pz <= -9.5;
    if (inCabin) {
      // Walk from the Espresso Bar straight up to ~1.05m beside the founder and face them!
      const dx = px - -4.16;
      const dz = pz - -13.35;
      const dist = Math.hypot(dx, dz) || 1;
      const stopDist = Math.max(0.4, dist - 1.05);
      const tx = THREE.MathUtils.clamp(-4.16 + (dx / dist) * stopDist, -4.4, 4.4);
      const tz = THREE.MathUtils.clamp(-13.35 + (dz / dist) * stopDist, -16.8, -10.6);
      setCoffeeTarget({ x: tx, z: tz, yaw: Math.atan2(px - tx, pz - tz) });
    } else {
      setCoffeeTarget({ x: -3.2, z: -13.35, yaw: Math.PI / 2 });
    }
  }, [coffeePhase]);

  const lastTossReqRef = useRef(tossRequestSeq);
  useEffect(() => {
    if (tossRequestSeq === lastTossReqRef.current) return;
    lastTossReqRef.current = tossRequestSeq;
    const p = playerRef.current;
    // Toss cleanly into the nearest hall's dustbin
    let nearest = OFFICE_ROOMS[0];
    let bestD = Infinity;
    for (const r of OFFICE_ROOMS) {
      const d = Math.hypot(r.center[0] - p.x, r.center[2] - p.z);
      if (d < bestD) {
        bestD = d;
        nearest = r;
      }
    }
    if (nearest) {
      onBinClick?.(nearest, [p.x, 0, p.z]);
    }
  }, [tossRequestSeq, onBinClick]);

  // Real choreographed coffee service & celebration reactions in the CEO Cabin
  const coffeeActionGoals = useMemo<Record<string, BotOverrideGoal>>(() => {
    const goals: Record<string, BotOverrideGoal> = {};
    if (conferenceGathering || conferenceActive || presentationGathering || presentationZooming || presentationActive) {
      return goals;
    }
    if (coffeePhase === "to_bar") {
      goals.ceo = {
        x: -4.16,
        y: 0,
        z: -13.35,
        yaw: -Math.PI / 2,
        seated: false,
        holdingProp: "none",
        servingAction: "none",
      };
    } else if (coffeePhase === "brewing") {
      goals.ceo = {
        x: -4.16,
        y: 0,
        z: -13.35,
        yaw: -Math.PI / 2,
        seated: false,
        holdingProp: "none",
        servingAction: "brew",
      };
    } else if (coffeePhase === "delivering") {
      goals.ceo = {
        x: coffeeTarget.x,
        y: 0,
        z: coffeeTarget.z,
        yaw: coffeeTarget.yaw,
        seated: false,
        holdingProp: "coffee",
        servingAction: "offer",
      };
    } else if (activeProp === "celebrate") {
      goals.ceo = { x: -1.67, y: 0, z: -14.98, yaw: 0, seated: false, servingAction: "cheer" };
      goals.cofounder = { x: 1.67, y: 0, z: -14.98, yaw: 0, seated: false, servingAction: "cheer" };
    }
    return goals;
  }, [
    coffeePhase,
    coffeeTarget,
    activeProp,
    conferenceGathering,
    conferenceActive,
    presentationGathering,
    presentationZooming,
    presentationActive,
  ]);

  const activeSeatGoals = useMemo<Record<string, BotOverrideGoal>>(() => {
    return { ...coffeeActionGoals, ...confSeatsInfo.goals, ...presGoals };
  }, [coffeeActionGoals, confSeatsInfo.goals, presGoals]);

  useEffect(() => {
    activeSeatGoalsRef.current = activeSeatGoals;
  }, [activeSeatGoals]);

  const conferenceLive = conferenceGathering || conferenceActive;

  return (
    <>
      <color attach="background" args={["#1A2742"]} />
      <fog attach="fog" args={["#1A2742", 48, 130]} />

      {/* Vibrant golden-dusk campus lighting (dims outer light subtly when Roundtable spotlight engages) */}
      <ambientLight intensity={conferenceLive ? 0.56 : 0.78} />
      <hemisphereLight args={["#BAE6FD", "#25573E", conferenceLive ? 0.68 : 0.95]} />
      <directionalLight position={[18, 34, 22]} intensity={conferenceLive ? 0.82 : 1.18} color="#FFF4D6" />
      <pointLight position={[0, 3.8, -2]} intensity={conferenceLive ? 34 : 8} color={conferenceLive ? confSeatsInfo.speakerColor : "#C084FC"} distance={18} />
      <pointLight position={[-14, 7, -14]} intensity={24} color="#8B5CF6" distance={34} />
      <pointLight position={[14, 7, -14]} intensity={20} color="#22D3EE" distance={32} />
      <pointLight position={[-6, 7, 10]} intensity={22} color="#06B6D4" distance={32} />
      <pointLight position={[11, 7, 10]} intensity={20} color="#34D399" distance={28} />
      <pointLight position={[-11, 7, 22]} intensity={26} color="#F59E0B" distance={30} />
      <pointLight position={[7, 7, 22]} intensity={22} color="#2DD4BF" distance={30} />

      <fog attach="fog" args={["#1A2742", 44, 118]} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={1.1} position={[0, 14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[32, 32, 1]} color="#E0E7FF" />
        <Lightformer form="ring" intensity={0.8} position={[-18, 8, -10]} scale={14} color="#C4B5FD" />
        <Lightformer form="rect" intensity={0.7} position={[18, 6, 12]} scale={[14, 10, 1]} color="#67E8F9" />
      </Environment>
      <ContactShadows
        position={[0, 0.008, 4]}
        opacity={0.38}
        scale={64}
        blur={2.4}
        far={5}
        frames={1}
        resolution={512}
        color="#050811"
      />

      {/* Lush manicured green campus lawn surrounding the roads & buildings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.025, 4]}>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial color="#1F513A" roughness={0.94} metalness={0.02} />
      </mesh>
      {/* Click-to-Walk office floor plane (ignores drags > 8px) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.016, 4]}
        onPointerDown={(e) => {
          floorDownRef.current = { x: e.clientX, y: e.clientY };
        }}
        onClick={(e) => {
          if (presentationActiveRef.current) return;
          if (floorDownRef.current && Math.hypot(e.clientX - floorDownRef.current.x, e.clientY - floorDownRef.current.y) > 8) {
            return;
          }
          if (seatedSeatRef.current) {
            const seat = seatedSeatRef.current;
            const [exitX, exitZ] = getSeatExitPos(seat);
            playerRef.current.x = exitX;
            playerRef.current.z = exitZ;
            seatedSeatRef.current = null;
            onStandUpRef.current?.();
          }
          const pt = e.point;
          const [tx, tz] = resolveWallCollision(pt.x, pt.z, playerRef.current.x, playerRef.current.z, 0.45, getBotCircles());
          playerPathRef.current = computePath(playerRef.current.x, playerRef.current.z, tx, tz);
        }}
      >
        <planeGeometry args={[42, 50]} />
        <meshStandardMaterial color="#275B43" roughness={0.92} metalness={0.04} />
      </mesh>

      {/* Click-to-walk destination indicator ring */}
      <mesh ref={walkRingRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.28, 0.44, 24]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.85} />
      </mesh>

      {/* Tech-Campus Roads, Crosswalks, HQ Arch, Streetlamps, Trees & Surrounding Buildings */}
      <CampusEnvironment playerPosRef={playerRef} />

      {/* 10 Connected Virtual Office Rooms */}
      {OFFICE_ROOMS.map((room) => (
        <RoomMesh
          key={room.key}
          room={room}
          highlighted={room.key === activeStageRoom}
          awaitingApproval={waitingRooms.includes(room.key)}
          conferenceLive={conferenceLive}
          conferenceSpeakerColor={confSeatsInfo.speakerColor}
        />
      ))}

      {/* Lived-in Interior Props (rugs, CEO Cabin lounge sofa/table, espresso bar, dustbins in all 10 halls, clickable seats, plants) */}
      <OfficeProps3D
        rooms={OFFICE_ROOMS}
        seatedSeatId={seatedSeat?.id || null}
        conferenceSpeakerSeatId={confSeatsInfo.speakerSeatId}
        conferenceSpeakerColor={confSeatsInfo.speakerColor}
        espressoBrewing={coffeePhase === "brewing"}
        binCounts={binCounts}
        tossEvent={tossEvent}
        onSeatClick={onSeatClick}
        onServeCoffee={onServeCoffee}
        onBinClick={(room) => onBinClick?.(room, [playerRef.current.x, 0, playerRef.current.z])}
      />

      {/* Live Animated 3D Handoff Beams (lead -> reviewer) */}
      {handoffBeams.map((beam) => {
        const fromAg = agents.find((a) => a.agent_key === beam.fromKey);
        const toAg = agents.find((a) => a.agent_key === beam.toKey);
        if (!fromAg || !toAg) return null;
        return (
          <HandoffBeam
            key={beam.id}
            fromPos={fromAg.target_pos}
            toPos={toAg.target_pos}
            color={beam.color}
            createdAt={beam.createdAt}
          />
        );
      })}

      {/* Flagship Monolithic Dual Leadership Desk inside CEO Cabin (Siva & Sarika share ONE panoramic command PC!) */}
      <ExecutiveDualDesk3D
        position={[0, 0, -16.35]}
        active={agents.some(
          (a) =>
            (a.agent_key === "ceo" || a.agent_key === "cofounder") &&
            (a.state === "WORKING" || a.state === "COLLABORATING" || a.state === "PLANNING" || a.state === "IN_MEETING")
        )}
        occupiedLeft={seatedMap.ceo ?? true}
        occupiedRight={seatedMap.cofounder ?? true}
      />

      {/* Fully assembled ergonomic workstations for the remaining 11 specialists */}
      {agents
        .filter((ag) => ag.agent_key !== "ceo" && ag.agent_key !== "cofounder")
        .map((ag) => (
          <Workstation3D
            key={`desk-${ag.agent_key}`}
            position={[ag.desk_pos[0], 0, ag.desk_pos[2] - 0.85]}
            agentKey={ag.agent_key}
            accentColor={ag.accent_color}
            active={ag.state === "WORKING" || ag.state === "TESTING" || ag.state === "COLLABORATING" || ag.state === "PLANNING"}
            occupied={seatedMap[ag.agent_key] ?? true}
          />
        ))}

      {/* 13 Live Backend-Driven AI Employee Characters */}
      {agents.map((ag) => {
        const activeBeam = handoffBeams.find((b) => b.fromKey === ag.agent_key);
        const targetAg = activeBeam ? agents.find((a) => a.agent_key === activeBeam.toKey) : null;
        const coffeeBubble =
          ag.agent_key === "ceo"
            ? coffeePhase === "to_bar"
              ? "Grabbing a fresh espresso!"
              : coffeePhase === "brewing"
                ? "Brewing fresh espresso…"
                : coffeePhase === "delivering"
                  ? "Here you go! Hot espresso"
                  : null
            : null;
        return (
          <AgentCharacter
            key={ag.agent_key}
            agent={ag}
            selected={selectedAgentKey === ag.agent_key}
            nearby={nearbyAgentKey === ag.agent_key}
            recommended={recommendedAgentKey === ag.agent_key}
            speechBubble={coffeeBubble || (targetAg ? `Handing off → ${targetAg.name.split(" ")[0]}` : null)}
            overrideGoal={activeSeatGoals[ag.agent_key] || null}
            playerPosRef={playerRef}
            liveBotPosRef={liveBotPosRef}
            onSelect={onSelectAgent}
            onSeatedChange={handleSeatedChange}
          />
        );
      })}

      {/* Live Ground-Plane Conversation Link between Founder and active/nearby specialist */}
      {(() => {
        const linkKey = selectedAgentKey || nearbyAgentKey;
        const linkAgent = linkKey ? agents.find((a) => a.agent_key === linkKey) : null;
        if (!linkAgent) return null;
        return (
          <ConversationLink3D
            playerPosRef={playerRef}
            liveBotPosRef={liveBotPosRef}
            agentKey={linkAgent.agent_key}
            fallbackPos={linkAgent.target_pos}
            color={linkAgent.accent_color}
            activeChat={selectedAgentKey === linkAgent.agent_key}
          />
        );
      })()}

      {/* Human Founder Avatar (hidden in First-Person inside-sim view, shown while seated before zoom-in) */}
      <PlayerAvatar
        positionRef={playerRef}
        hidden={cameraView === "firstperson" && !presentationActive}
        seated={Boolean(seatedSeat)}
        seatY={seatedSeat?.roomKey === "presentation" ? 0.06 : 0}
        handRaised={handRaised}
        activeProp={activeProp}
        propBadge={propBadge}
        actionSeq={actionSeq}
        attentive={Boolean(nearbyAgentKey && !selectedAgentKey)}
        talking={Boolean(selectedAgentKey)}
        lookYawRef={playerLookYawRef}
      />
    </>
  );
}

export default function VirtualOffice3D(props: VirtualOffice3DProps) {
  return (
    <Canvas
      camera={{ position: [0, 12, -2], fov: 48, near: 0.05, far: 220 }}
      dpr={[1, 1.75]}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      style={{ width: "100%", height: "100%", background: "#1A2742" }}
    >
      <OfficeSceneContent {...props} />
    </Canvas>
  );
}
