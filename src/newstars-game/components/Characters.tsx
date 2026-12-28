import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { getAgentAppearance } from "../characterCatalog";
import { STATE_COLORS } from "../rooms";
import type { AgentInfo } from "../types";
import BoyAvatar3D from "./BoyAvatar3D";
import GlbCharacterModel from "./GlbCharacterModel";
import StylizedBot3D from "./StylizedBot3D";

interface AgentCharacterProps {
  agent: AgentInfo;
  selected: boolean;
  nearby: boolean;
  recommended?: boolean;
  playerPosRef: React.MutableRefObject<{ x: number; z: number; yaw: number; moving: boolean }>;
  onSelect: (agent: AgentInfo) => void;
}

/**
 * Stylized character-based 3D AI employee (zero generic robots!).
 * Each of the 12 specialists renders a unique custom character appearance
 * (with optional GLB/GLTF + AnimationMixer override), smooth blended
 * animations (idle, walk, run, sit/type at desk, talk gestures, celebrate),
 * distance-based LOD, proximity interaction prompt, and click-to-chat.
 */
export function AgentCharacter({
  agent,
  selected,
  nearby,
  recommended = false,
  playerPosRef,
  onSelect,
}: AgentCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const downPosRef = useRef<{ x: number; y: number } | null>(null);
  const [isWalking, setIsWalking] = useState(false);
  const [atDesk, setAtDesk] = useState(true);
  const walkingRef = useRef(false);
  const atDeskRef = useRef(true);

  const curPos = useRef(new THREE.Vector3(agent.target_pos[0], 0, agent.target_pos[2]));
  const stateColor = useMemo(() => STATE_COLORS[agent.state] || "#94A3B8", [agent.state]);
  const appearance = useMemo(() => getAgentAppearance(agent), [agent]);
  const seed = useMemo(
    () => agent.agent_key.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0),
    [agent.agent_key]
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const root = rootRef.current;
    if (!root) return;

    const tx = agent.target_pos[0];
    const tz = agent.target_pos[2];
    const dx = tx - curPos.current.x;
    const dz = tz - curPos.current.z;
    const dist = Math.hypot(dx, dz);
    const walking = dist > 0.12;

    if (walking !== walkingRef.current) {
      walkingRef.current = walking;
      setIsWalking(walking);
    }

    const nearHomeDesk = Math.hypot(curPos.current.x - agent.desk_pos[0], curPos.current.z - agent.desk_pos[2]) < 1.2;
    if (nearHomeDesk !== atDeskRef.current) {
      atDeskRef.current = nearHomeDesk;
      setAtDesk(nearHomeDesk);
    }

    if (walking) {
      const speed = dist > 5 ? 4.2 : 3.2;
      const step = Math.min(speed * dt, dist);
      curPos.current.x += (dx / dist) * step;
      curPos.current.z += (dz / dist) * step;
      const desiredYaw = Math.atan2(dx, dz);
      const diff = Math.atan2(Math.sin(desiredYaw - root.rotation.y), Math.cos(desiredYaw - root.rotation.y));
      root.rotation.y += diff * Math.min(1, 10 * dt);
    } else if (nearby || selected) {
      // Smoothly turn to face the founder when conversing
      const px = playerPosRef.current.x - curPos.current.x;
      const pz = playerPosRef.current.z - curPos.current.z;
      const desiredYaw = Math.atan2(px, pz);
      const diff = Math.atan2(Math.sin(desiredYaw - root.rotation.y), Math.cos(desiredYaw - root.rotation.y));
      root.rotation.y += diff * Math.min(1, 8 * dt);
    } else if (nearHomeDesk && (agent.state === "WORKING" || agent.state === "TESTING" || agent.state === "PLANNING")) {
      // Face monitors slightly inward when seated working at desk
      const diff = Math.atan2(Math.sin(Math.PI - root.rotation.y), Math.cos(Math.PI - root.rotation.y));
      root.rotation.y += diff * Math.min(1, 6 * dt);
    } else {
      // Face room doorway cleanly when greeting/idle
      const diff = Math.atan2(Math.sin(0 - root.rotation.y), Math.cos(0 - root.rotation.y));
      root.rotation.y += diff * Math.min(1, 5 * dt);
    }

    root.position.set(curPos.current.x, 0, curPos.current.z);

    if (beaconRef.current) {
      beaconRef.current.position.y = 2.08 + Math.sin(t * 3 + tz) * 0.05;
      beaconRef.current.rotation.y = t * 1.6;
      const pulse =
        agent.state === "WAITING_FOR_APPROVAL"
          ? 1 + Math.sin(t * 6) * 0.35
          : selected
            ? 1.25
            : 1;
      beaconRef.current.scale.setScalar(pulse);
    }
  });

  const proceduralNode = (
    <StylizedBot3D
      config={appearance}
      state={agent.state}
      walking={isWalking}
      talking={nearby || selected}
      sittingAtDesk={atDesk && !nearby && !selected}
      seed={seed}
    />
  );

  return (
    <group
      ref={rootRef}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "default";
      }}
      onPointerDown={(e) => {
        downPosRef.current = { x: e.clientX, y: e.clientY };
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (downPosRef.current) {
          const moved = Math.hypot(e.clientX - downPosRef.current.x, e.clientY - downPosRef.current.y);
          if (moved > 8) return; // Ignore camera orbit drags
        }
        onSelect(agent);
      }}
    >
      {/* Floor selection, proximity, next-step & status ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[selected || nearby || recommended ? 0.56 : 0.44, selected || nearby || recommended ? 0.72 : 0.51, 32]} />
        <meshBasicMaterial
          color={selected ? "#FFFFFF" : nearby ? agent.accent_color : recommended ? "#34D399" : stateColor}
          transparent
          opacity={selected || nearby || recommended ? 0.94 : 0.5}
        />
      </mesh>

      {appearance.glb_url ? (
        <GlbCharacterModel
          url={appearance.glb_url}
          state={agent.state}
          walking={isWalking}
          heightScale={appearance.height_scale}
          fallback={proceduralNode}
        />
      ) : (
        proceduralNode
      )}

      {/* Floating Status Diamond Beacon */}
      <mesh ref={beaconRef} position={[0, 2.08, 0]}>
        <octahedronGeometry args={[0.095, 0]} />
        <meshBasicMaterial color={stateColor} />
      </mesh>

      {/* Compact Name, State & Proximity Talk Badge */}
      <Html center position={[0, nearby && !selected ? 2.54 : 2.4, 0]} zIndexRange={[2, 0]} style={{ pointerEvents: "auto" }}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(agent);
          }}
          style={{
            background: nearby ? "rgba(15, 15, 26, 0.95)" : recommended ? "rgba(6, 78, 59, 0.92)" : "rgba(9, 9, 13, 0.86)",
            border: `1px solid ${selected ? "#FFFFFF" : nearby ? agent.accent_color : recommended ? "#34D399" : stateColor}`,
            borderRadius: "6px",
            padding: nearby || recommended ? "3px 9px" : "2px 7px",
            whiteSpace: "nowrap",
            textAlign: "center",
            boxShadow: nearby
              ? `0 0 16px ${agent.accent_color}66`
              : recommended
                ? "0 0 14px rgba(52, 211, 153, 0.55)"
                : "0 4px 12px rgba(0,0,0,0.45)",
            cursor: "pointer",
          }}
        >
          <div style={{ fontSize: "9px", fontWeight: 800, color: "#F4F4F5", letterSpacing: "0.06em" }}>
            {agent.name}
          </div>
          <div style={{ fontSize: "7px", fontWeight: 700, color: nearby ? agent.accent_color : recommended ? "#6EE7B7" : stateColor, letterSpacing: "0.1em" }}>
            {nearby && !selected
              ? `[E] TALK TO ${agent.name.split(" ")[0].toUpperCase()}`
              : recommended && !selected
                ? `NEXT → MEET ${agent.name.split(" ")[0].toUpperCase()}`
                : agent.state.replace(/_/g, " ")}
          </div>
        </button>
      </Html>
    </group>
  );
}

/**
 * Human Founder Player avatar rendered as the stylized 3D boy (green lightning tee,
 * auburn spiky hair, khaki cargo shorts, smartwatch, maroon/white sneakers).
 */
export function PlayerAvatar({
  positionRef,
  hidden = false,
}: {
  positionRef: React.MutableRefObject<{ x: number; z: number; yaw: number; moving: boolean }>;
  hidden?: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const p = positionRef.current;
    if (rootRef.current) {
      rootRef.current.position.set(p.x, 0, p.z);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, p.yaw, 0.2);
    }
  });

  return (
    <group ref={rootRef} visible={!hidden}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <ringGeometry args={[0.48, 0.62, 32]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.85} />
      </mesh>
      <BoyAvatar3D movingRef={positionRef} />
      {!hidden && (
        <Html center position={[0, 2.08, 0]} zIndexRange={[2, 0]} style={{ pointerEvents: "none" }}>
          <div
            style={{
              background: "rgba(8, 145, 178, 0.92)",
              border: "1px solid #67E8F9",
              borderRadius: "999px",
              padding: "2px 9px",
              fontSize: "8px",
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            You (Founder)
          </div>
        </Html>
      )}
    </group>
  );
}
