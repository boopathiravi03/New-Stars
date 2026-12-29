import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { getAgentAppearance } from "../characterCatalog";
import { computePath, type GridPoint } from "../pathfinding";
import { STATE_COLORS } from "../rooms";
import type { AgentInfo } from "../types";
import BoyAvatar3D from "./BoyAvatar3D";
import GlbCharacterModel from "./GlbCharacterModel";
import StylizedBot3D from "./StylizedBot3D";

export interface BotOverrideGoal {
  x: number;
  y: number;
  z: number;
  yaw: number;
  seated: boolean;
  talking?: boolean;
  rush?: boolean;
}

interface AgentCharacterProps {
  agent: AgentInfo;
  selected: boolean;
  nearby: boolean;
  recommended?: boolean;
  speechBubble?: string | null;
  overrideGoal?: BotOverrideGoal | null;
  playerPosRef: React.MutableRefObject<{ x: number; z: number; yaw: number; moving: boolean }>;
  onSelect: (agent: AgentInfo) => void;
  onSeatedChange?: (agentKey: string, seated: boolean) => void;
}

/**
 * Stylized character-based 3D AI employee (zero generic robots!).
 * Each of the 13 specialists renders a unique custom character appearance
 * (with optional GLB/GLTF + AnimationMixer override), smooth blended
 * animations (idle, walk, run, sit/type at desk, talk gestures, celebrate),
 * reliable collision-free chair entry/exit (steps cleanly clear beside chair
 * before turning to greet or walking via A*), eye-contact head tracking,
 * distance-based LOD, proximity interaction prompt, and click-to-chat.
 */
export function AgentCharacter({
  agent,
  selected,
  nearby,
  recommended = false,
  speechBubble = null,
  overrideGoal = null,
  playerPosRef,
  onSelect,
  onSeatedChange,
}: AgentCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const badgeRef = useRef<HTMLButtonElement>(null);
  const labelAlphaRef = useRef(0);
  const hoveredRef = useRef(false);
  const downPosRef = useRef<{ x: number; y: number } | null>(null);
  const lookYawRef = useRef(0);
  const speedRef = useRef(0);

  const [isWalking, setIsWalking] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSeated, setIsSeated] = useState(true);
  const walkingRef = useRef(false);
  const runningRef = useRef(false);
  const seatedRef = useRef(true);
  const onSeatedRef = useRef(onSeatedChange);
  useEffect(() => {
    onSeatedRef.current = onSeatedChange;
  }, [onSeatedChange]);

  const curPos = useRef(new THREE.Vector3(agent.target_pos[0], 0, agent.target_pos[2]));
  const pathRef = useRef<GridPoint[]>([]);
  const lastGoalRef = useRef<string>("");

  // Clear open aisle spot diagonally beside the ergonomic chair (guaranteed zero clip across all 13 rooms!)
  const deskSideX = agent.desk_pos[0] - 0.62;
  const deskSideZ = agent.desk_pos[2] + 0.52;
  const wantsSitAtDesk =
    !overrideGoal &&
    Math.hypot(agent.target_pos[0] - agent.desk_pos[0], agent.target_pos[2] - agent.desk_pos[2]) < 0.3 &&
    !nearby &&
    !selected &&
    agent.state !== "COLLABORATING" &&
    agent.state !== "IN_MEETING" &&
    agent.state !== "WAITING_FOR_APPROVAL" &&
    agent.state !== "COMPLETED";

  const goalX = overrideGoal
    ? overrideGoal.x
    : wantsSitAtDesk
      ? agent.desk_pos[0]
      : Math.hypot(agent.target_pos[0] - agent.desk_pos[0], agent.target_pos[2] - agent.desk_pos[2]) < 0.3
        ? deskSideX
        : agent.target_pos[0];
  const goalY = overrideGoal ? overrideGoal.y : 0;
  const goalZ = overrideGoal
    ? overrideGoal.z
    : wantsSitAtDesk
      ? agent.desk_pos[2] + 0.03
      : Math.hypot(agent.target_pos[0] - agent.desk_pos[0], agent.target_pos[2] - agent.desk_pos[2]) < 0.3
        ? deskSideZ
        : agent.target_pos[2];

  const stateColor = useMemo(() => STATE_COLORS[agent.state] || "#94A3B8", [agent.state]);
  const appearance = useMemo(() => getAgentAppearance(agent), [agent]);
  const seed = useMemo(
    () => agent.agent_key.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0),
    [agent.agent_key]
  );

  // Recompute collision-free path whenever logical destination changes
  useEffect(() => {
    const gk = `${goalX.toFixed(2)},${goalZ.toFixed(2)},${overrideGoal ? "ovr" : "home"}`;
    if (gk === lastGoalRef.current) return;
    lastGoalRef.current = gk;
    const distToGoal = Math.hypot(goalX - curPos.current.x, goalZ - curPos.current.z);
    if (overrideGoal) {
      if (overrideGoal.rush && distToGoal > 5.5) {
        if (overrideGoal.z > 12) {
          // Presentation Room: stagger outside south doorway & file straight up the wide center aisle
          const entryX = -11 + ((seed % 5) - 2) * 0.36;
          const entryZ = 26.6 + (seed % 6) * 0.38;
          curPos.current.set(entryX, 0, entryZ);
          const aisleZ = overrideGoal.seated ? overrideGoal.z + 0.56 : 21.85;
          pathRef.current = [
            [-11 + (overrideGoal.x < -11 ? -0.35 : 0.35), Math.max(aisleZ, 23.8)],
            [-11 + (overrideGoal.x < -11 ? -0.35 : 0.35), aisleZ],
            [goalX, aisleZ],
            [goalX, goalZ],
          ];
        } else {
          // Conference Hall: stagger outside south doorway & walk cleanly around the round table perimeter (r = 2.75)
          const entryX = ((seed % 5) - 2) * 0.34;
          const entryZ = 2.85 + (seed % 4) * 0.42;
          curPos.current.set(entryX, 0, entryZ);
          const targetAng = Math.atan2(goalX, goalZ + 2);
          const sideSign = targetAng >= 0 ? 1 : -1;
          const midAng = sideSign * Math.min(Math.abs(targetAng), Math.PI * 0.55);
          pathRef.current = [
            [Math.sin(midAng) * 2.85, -2 + Math.cos(midAng) * 2.85],
            [goalX, goalZ],
          ];
        }
      } else {
        pathRef.current = [[goalX, goalZ]];
      }
      return;
    }
    if (distToGoal < 1.35) {
      // Short step cleanly between chair seat and aisle side spot (no A* detour needed)
      pathRef.current = [[goalX, goalZ]];
    } else {
      const astar = computePath(curPos.current.x, curPos.current.z, goalX, goalZ);
      // If leaving the chair, step sideways clear of the backrest first before heading down the corridor
      const leavingChair = Math.hypot(curPos.current.x - agent.desk_pos[0], curPos.current.z - agent.desk_pos[2]) < 0.5;
      pathRef.current = leavingChair ? [[deskSideX, deskSideZ], ...astar] : astar;
    }
  }, [goalX, goalZ, overrideGoal, agent.desk_pos, deskSideX, deskSideZ, seed]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const root = rootRef.current;
    if (!root) return;

    const wp = pathRef.current[0];
    const tx = wp ? wp[0] : goalX;
    const tz = wp ? wp[1] : goalZ;
    const dx = tx - curPos.current.x;
    const dz = tz - curPos.current.z;
    const dist = Math.hypot(dx, dz);
    const totalDist = Math.hypot(goalX - curPos.current.x, goalZ - curPos.current.z);
    const walking = totalDist > 0.08;
    const running = walking && totalDist > 5.0;

    if (walking !== walkingRef.current) {
      walkingRef.current = walking;
      setIsWalking(walking);
    }
    if (running !== runningRef.current) {
      runningRef.current = running;
      setIsRunning(running);
    }

    // Smooth acceleration / deceleration so starts & stops feel weighty and human
    const rushSpeed = overrideGoal?.rush ? 5.6 : 3.0;
    const targetSpeed = walking ? (totalDist < 0.55 ? 2.0 : running ? 4.8 : rushSpeed) : 0;
    speedRef.current = THREE.MathUtils.lerp(speedRef.current, targetSpeed, 1 - Math.exp(-10 * dt));

    if (walking) {
      const step = Math.min(Math.max(speedRef.current, 0.65) * dt, Math.max(dist, 0.001));
      if (dist > 0.01) {
        curPos.current.x += (dx / dist) * step;
        curPos.current.z += (dz / dist) * step;
        const desiredYaw = Math.atan2(dx, dz);
        const diff = Math.atan2(Math.sin(desiredYaw - root.rotation.y), Math.cos(desiredYaw - root.rotation.y));
        root.rotation.y += diff * Math.min(1, 12 * dt);
      }
      if (wp && dist <= step + 0.08) {
        pathRef.current.shift();
      }
    } else if (overrideGoal) {
      const diff = Math.atan2(Math.sin(overrideGoal.yaw - root.rotation.y), Math.cos(overrideGoal.yaw - root.rotation.y));
      root.rotation.y += diff * Math.min(1, 10 * dt);
    } else if (wantsSitAtDesk) {
      // Face dual monitors cleanly when seated at the ergonomic chair
      const diff = Math.atan2(Math.sin(Math.PI - root.rotation.y), Math.cos(Math.PI - root.rotation.y));
      root.rotation.y += diff * Math.min(1, 8 * dt);
    } else if (nearby || selected) {
      // Smoothly turn to face the founder from clear aisle floor (zero chair clipping!)
      const px = playerPosRef.current.x - curPos.current.x;
      const pz = playerPosRef.current.z - curPos.current.z;
      const desiredYaw = Math.atan2(px, pz);
      const diff = Math.atan2(Math.sin(desiredYaw - root.rotation.y), Math.cos(desiredYaw - root.rotation.y));
      root.rotation.y += diff * Math.min(1, 8 * dt);
    } else {
      // Face room doorway cleanly when greeting/idle beside desk
      const diff = Math.atan2(Math.sin(0 - root.rotation.y), Math.cos(0 - root.rotation.y));
      root.rotation.y += diff * Math.min(1, 5.5 * dt);
    }

    // Only flip to seated posture once the avatar has actually reached the chair/sofa seat
    const deskSeated = !overrideGoal && wantsSitAtDesk && !walking && totalDist <= 0.14;
    const ovrSeated = Boolean(overrideGoal?.seated) && !walking && totalDist <= 0.18;
    const actuallySeated = deskSeated || ovrSeated;
    if (actuallySeated !== seatedRef.current) {
      seatedRef.current = actuallySeated;
      setIsSeated(actuallySeated);
    }
    onSeatedRef.current?.(agent.agent_key, deskSeated);

    // Subtle natural head eye-contact tracking toward founder when standing within 5.5m
    const px = playerPosRef.current.x - curPos.current.x;
    const pz = playerPosRef.current.z - curPos.current.z;
    const pDist = Math.hypot(px, pz);
    if (!walking && !actuallySeated && !overrideGoal && pDist < 5.5) {
      const worldToPlayer = Math.atan2(px, pz);
      const rel = Math.atan2(Math.sin(worldToPlayer - root.rotation.y), Math.cos(worldToPlayer - root.rotation.y));
      lookYawRef.current = THREE.MathUtils.clamp(rel, -0.52, 0.52);
    } else {
      lookYawRef.current = 0;
    }

    const targetY = !walking && (ovrSeated || (overrideGoal && !overrideGoal.seated)) ? goalY : 0;
    root.position.set(
      curPos.current.x,
      THREE.MathUtils.lerp(root.position.y, targetY, 1 - Math.exp(-10 * dt)),
      curPos.current.z
    );

    if (beaconRef.current) {
      beaconRef.current.position.y = (actuallySeated ? 1.92 : 2.08) + Math.sin(t * 3 + tz) * 0.05;
      beaconRef.current.rotation.y = t * 1.6;
      const pulse =
        agent.state === "WAITING_FOR_APPROVAL"
          ? 1 + Math.sin(t * 6) * 0.35
          : selected
            ? 1.25
            : 1;
      beaconRef.current.scale.setScalar(pulse);
    }

    // Slow, smooth proximity reveal animation for the bot's name card (quiet during presentation seating)
    let targetAlpha = 0;
    if (overrideGoal?.seated) {
      targetAlpha = hoveredRef.current ? 1 : 0;
    } else if (nearby || selected || hoveredRef.current) {
      targetAlpha = 1;
    } else if (pDist < 6.8) {
      const u = THREE.MathUtils.clamp((6.8 - pDist) / 3.2, 0, 1);
      targetAlpha = u * u * (3 - 2 * u);
    } else if (recommended && pDist < 8.5) {
      const u = THREE.MathUtils.clamp((8.5 - pDist) / 3.6, 0, 1);
      targetAlpha = u * u * (3 - 2 * u);
    }
    const rate = targetAlpha > labelAlphaRef.current ? 2.8 : 2.2;
    labelAlphaRef.current = THREE.MathUtils.lerp(
      labelAlphaRef.current,
      targetAlpha,
      1 - Math.exp(-rate * dt)
    );
    if (badgeRef.current) {
      const a = labelAlphaRef.current;
      const clamped = a < 0.01 ? 0 : a > 0.995 ? 1 : a;
      badgeRef.current.style.opacity = clamped.toFixed(3);
      badgeRef.current.style.transform = `translateY(${((1 - clamped) * 12).toFixed(2)}px) scale(${(0.86 + clamped * 0.14).toFixed(3)})`;
      badgeRef.current.style.pointerEvents = clamped > 0.25 ? "auto" : "none";
    }
  });

  const proceduralNode = (
    <StylizedBot3D
      config={appearance}
      state={agent.state}
      walking={isWalking}
      running={isRunning}
      talking={nearby || selected || Boolean(overrideGoal?.talking && !isWalking)}
      sittingAtDesk={isSeated && !overrideGoal?.seated}
      audienceSeated={isSeated && Boolean(overrideGoal?.seated)}
      lookYawRef={lookYawRef}
      speedRef={speedRef}
      seed={seed}
    />
  );

  return (
    <group
      ref={rootRef}
      onPointerOver={() => {
        hoveredRef.current = true;
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        hoveredRef.current = false;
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

      {/* Transient Handoff / Standup Speech Bubble */}
      {speechBubble && (
        <Html center position={[0, 3.05, 0]} zIndexRange={[3, 0]} style={{ pointerEvents: "none" }}>
          <div
            style={{
              maxWidth: "190px",
              background: "rgba(15, 23, 42, 0.94)",
              border: `1px solid ${agent.accent_color}`,
              borderRadius: "10px",
              padding: "4px 9px",
              fontSize: "8.5px",
              fontWeight: 700,
              color: "#E2E8F0",
              textAlign: "center",
              boxShadow: `0 6px 18px rgba(0,0,0,0.5), 0 0 12px ${agent.accent_color}55`,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {speechBubble}
          </div>
        </Html>
      )}

      {/* Compact Name, State & Proximity Talk Badge (slowly fades & rises as founder approaches) */}
      <Html center position={[0, nearby && !selected ? 2.54 : 2.4, 0]} zIndexRange={[2, 0]} style={{ pointerEvents: "none" }}>
        <button
          ref={badgeRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(agent);
          }}
          style={{
            opacity: 0,
            transform: "translateY(12px) scale(0.86)",
            pointerEvents: "none",
            willChange: "opacity, transform",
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
  seated = false,
  seatY = 0,
  handRaised = false,
}: {
  positionRef: React.MutableRefObject<{ x: number; z: number; yaw: number; moving: boolean }>;
  hidden?: boolean;
  seated?: boolean;
  seatY?: number;
  handRaised?: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const p = positionRef.current;
    if (rootRef.current) {
      rootRef.current.position.set(
        p.x,
        THREE.MathUtils.lerp(rootRef.current.position.y, seated ? seatY : 0, 0.25),
        p.z
      );
      let diff = p.yaw - rootRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rootRef.current.rotation.y += diff * 0.22;
    }
  });

  return (
    <group ref={rootRef} visible={!hidden}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, seated ? -seatY + 0.035 : 0.035, 0]}>
        <ringGeometry args={[0.48, 0.62, 32]} />
        <meshBasicMaterial color={handRaised ? "#F59E0B" : "#22D3EE"} transparent opacity={0.85} />
      </mesh>
      <BoyAvatar3D movingRef={positionRef} seated={seated} handRaised={handRaised} />
      {!hidden && (
        <Html center position={[0, seated ? 1.9 : 2.08, 0]} zIndexRange={[2, 0]} style={{ pointerEvents: "none" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px" }}>
            {handRaised && (
              <div
                style={{
                  background: "rgba(245, 158, 11, 0.96)",
                  border: "1px solid #FDE68A",
                  borderRadius: "999px",
                  padding: "2px 9px",
                  fontSize: "8px",
                  fontWeight: 900,
                  color: "#09090B",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  boxShadow: "0 0 14px rgba(245, 158, 11, 0.65)",
                }}
              >
                Question Raised
              </div>
            )}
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
              {seated ? "You (Seated)" : "You (Founder)"}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
