import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { getAgentAppearance } from "../characterCatalog";
import { computePath, type GridPoint } from "../pathfinding";
import { STATE_COLORS, getFloorElevationAt, resolveWallCollision } from "../rooms";
import type { AgentInfo } from "../types";
import BoyAvatar3D, { type FounderProp } from "./BoyAvatar3D";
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
  holdingProp?: "none" | "coffee";
  servingAction?: "none" | "brew" | "offer" | "cheer";
}

export interface LiveBotState {
  x: number;
  z: number;
  seated: boolean;
}

interface AgentCharacterProps {
  agent: AgentInfo;
  selected: boolean;
  nearby: boolean;
  recommended?: boolean;
  speechBubble?: string | null;
  overrideGoal?: BotOverrideGoal | null;
  playerPosRef: React.MutableRefObject<{ x: number; z: number; yaw: number; moving: boolean }>;
  liveBotPosRef?: React.MutableRefObject<Record<string, LiveBotState>>;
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
  liveBotPosRef,
  onSelect,
  onSeatedChange,
}: AgentCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [inLabelRange, setInLabelRange] = useState(false);
  const inLabelRangeRef = useRef(false);
  const downPosRef = useRef<{ x: number; y: number } | null>(null);
  const lookYawRef = useRef(0);
  const speedRef = useRef(0);

  const [isWalking, setIsWalking] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSeated, setIsSeated] = useState(true);
  const walkingRef = useRef(false);
  const runningRef = useRef(false);
  const seatedRef = useRef(true);
  const lastSentDeskSeatedRef = useRef<boolean | null>(null);
  const onSeatedRef = useRef(onSeatedChange);
  useEffect(() => {
    onSeatedRef.current = onSeatedChange;
  }, [onSeatedChange]);

  const curPos = useRef(new THREE.Vector3(agent.target_pos[0], 0, agent.target_pos[2]));
  const pathRef = useRef<GridPoint[]>([]);
  const lastGoalRef = useRef<string>("");

  // Clear open aisle spot diagonally beside the ergonomic chair (Sarika steps right to mirror Siva symmetrically!)
  const deskSideSign = agent.agent_key === "cofounder" ? 1 : -1;
  const deskSideX = agent.desk_pos[0] + deskSideSign * 0.62;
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
        const nextX = curPos.current.x + (dx / dist) * step;
        const nextZ = curPos.current.z + (dz / dist) * step;
        // Stop cleanly short of the founder so bots never walk straight through the player
        const pDistNext = Math.hypot(nextX - playerPosRef.current.x, nextZ - playerPosRef.current.z);
        const allowMove = Boolean(overrideGoal?.seated) || pDistNext >= 0.84;
        if (allowMove) {
          curPos.current.x = nextX;
          curPos.current.z = nextZ;
        }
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
    if (lastSentDeskSeatedRef.current !== deskSeated) {
      lastSentDeskSeatedRef.current = deskSeated;
      onSeatedRef.current?.(agent.agent_key, deskSeated);
    }

    // Subtle natural head eye-contact tracking toward founder when standing nearby or actively chatting
    const px = playerPosRef.current.x - curPos.current.x;
    const pz = playerPosRef.current.z - curPos.current.z;
    const pDist = Math.hypot(px, pz);
    const maxTrackDist = selected ? 7.5 : 5.5;
    if (!walking && !actuallySeated && !overrideGoal && pDist < maxTrackDist) {
      const worldToPlayer = Math.atan2(px, pz);
      const rel = Math.atan2(Math.sin(worldToPlayer - root.rotation.y), Math.cos(worldToPlayer - root.rotation.y));
      lookYawRef.current = THREE.MathUtils.clamp(rel, -0.58, 0.58);
    } else {
      lookYawRef.current = 0;
    }

    // Enforce live bot-vs-founder personal space safely clamped against walls/furniture
    if (!overrideGoal?.seated && !deskSeated) {
      const fx = curPos.current.x - playerPosRef.current.x;
      const fz = curPos.current.z - playerPosRef.current.z;
      const fDist = Math.hypot(fx, fz);
      if (fDist < 0.84) {
        const ux = fDist > 0.001 ? fx / fDist : 0;
        const uz = fDist > 0.001 ? fz / fDist : 1;
        const [safeX, safeZ] = resolveWallCollision(
          playerPosRef.current.x + ux * 0.86,
          playerPosRef.current.z + uz * 0.86,
          curPos.current.x,
          curPos.current.z,
          0.34
        );
        curPos.current.x = safeX;
        curPos.current.z = safeZ;
      }
    }

    // Publish live position & seated state so founder collision skips already-covered chairs
    if (liveBotPosRef) {
      liveBotPosRef.current[agent.agent_key] = {
        x: curPos.current.x,
        z: curPos.current.z,
        seated: actuallySeated,
      };
    }

    const floorY = getFloorElevationAt(curPos.current.x, curPos.current.z);
    const targetY = !walking && (ovrSeated || (overrideGoal && !overrideGoal.seated)) ? goalY : actuallySeated ? 0 : floorY;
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

    // Update proximity label visibility only when crossing distance thresholds (CSS drives smooth fade/rise)
    const nearRange = pDist < 6.8 || (recommended && pDist < 8.5);
    if (nearRange !== inLabelRangeRef.current) {
      inLabelRangeRef.current = nearRange;
      setInLabelRange(nearRange);
    }
  });

  const showLabel = overrideGoal?.seated
    ? hovered
    : nearby || selected || hovered || inLabelRange;

  const proceduralNode = (
    <StylizedBot3D
      config={appearance}
      state={agent.state}
      walking={isWalking}
      running={isRunning}
      talking={selected || Boolean(overrideGoal?.talking && !isWalking)}
      attentive={nearby && !selected && !isWalking}
      sittingAtDesk={isSeated && !overrideGoal?.seated}
      audienceSeated={isSeated && Boolean(overrideGoal?.seated)}
      lookYawRef={lookYawRef}
      speedRef={speedRef}
      holdingProp={overrideGoal?.holdingProp || "none"}
      servingAction={overrideGoal?.servingAction || "none"}
      seed={seed}
    />
  );

  return (
    <group
      ref={rootRef}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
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

      {/* Compact Name, State & Proximity Talk Badge (smooth declarative fade & rise on approach) */}
      <Html center position={[0, 2.66, 0]} zIndexRange={[4, 1]} style={{ pointerEvents: "none" }}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(agent);
          }}
          style={{
            display: "inline-flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: showLabel ? 1 : 0,
            transform: showLabel ? "translateY(0px) scale(1)" : "translateY(10px) scale(0.88)",
            transition:
              "opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1), transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
            pointerEvents: showLabel ? "auto" : "none",
            background: nearby ? "rgba(15, 15, 26, 0.96)" : recommended ? "rgba(6, 78, 59, 0.94)" : "rgba(9, 9, 13, 0.88)",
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
  activeProp = "none",
  propBadge = "",
  actionSeq = 0,
  attentive = false,
  talking = false,
  lookYawRef,
}: {
  positionRef: React.MutableRefObject<{ x: number; z: number; yaw: number; moving: boolean }>;
  hidden?: boolean;
  seated?: boolean;
  seatY?: number;
  handRaised?: boolean;
  activeProp?: FounderProp;
  propBadge?: string;
  actionSeq?: number;
  attentive?: boolean;
  talking?: boolean;
  lookYawRef?: React.MutableRefObject<number>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const ringMeshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const p = positionRef.current;
    const dt = Math.min(delta, 0.05);
    const blend = 1 - Math.exp(-16 * dt);
    if (rootRef.current) {
      const targetY = seated ? seatY : getFloorElevationAt(p.x, p.z);
      rootRef.current.position.set(
        p.x,
        THREE.MathUtils.lerp(rootRef.current.position.y, targetY, blend),
        p.z
      );
      if (ringMeshRef.current) {
        // Keep floor ring crisp flush on top of stage/floor (or floor under seat when seated)
        ringMeshRef.current.position.y = seated ? -seatY + 0.035 : 0.03;
      }
      let diff = p.yaw - rootRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rootRef.current.rotation.y += diff * 0.22;
    }
  });

  const ringColor = handRaised
    ? "#F59E0B"
    : activeProp === "coffee"
      ? "#FBBF24"
      : activeProp === "celebrate"
        ? "#34D399"
        : activeProp === "notebook"
          ? "#60A5FA"
          : "#22D3EE";

  return (
    <group ref={rootRef} visible={!hidden}>
      <mesh ref={ringMeshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, seated ? -seatY + 0.035 : 0.03, 0]}>
        <ringGeometry args={[0.48, 0.62, 32]} />
        <meshBasicMaterial color={ringColor} transparent opacity={0.85} />
      </mesh>
      <BoyAvatar3D
        movingRef={positionRef}
        seated={seated}
        handRaised={handRaised}
        activeProp={activeProp}
        actionSeq={actionSeq}
        attentive={attentive}
        talking={talking}
        lookYawRef={lookYawRef}
      />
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
            {!handRaised && propBadge && (
              <div
                style={{
                  background: "rgba(24, 24, 38, 0.94)",
                  border: `1px solid ${ringColor}`,
                  borderRadius: "999px",
                  padding: "2px 10px",
                  fontSize: "8px",
                  fontWeight: 800,
                  color: "#FEF3C7",
                  letterSpacing: "0.06em",
                  whiteSpace: "nowrap",
                  boxShadow: `0 0 14px ${ringColor}55`,
                }}
              >
                {propBadge}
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
