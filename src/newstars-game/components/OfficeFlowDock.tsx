import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Clock, Sparkles } from "lucide-react";
import { OFFICE_ROOMS, type RoomSpec } from "../rooms";
import type { StageInfo } from "../types";

type FlowStatus = "completed" | "partial" | "active" | "waiting" | "locked";

interface OfficeFlowDockProps {
  stages: StageInfo[];
  activeStageRoom: string;
  currentRoomKey: string | null;
}

function getRoomFlowState(
  room: RoomSpec,
  stages: StageInfo[],
  completedStages: number,
  currentRoomKey: string | null
): { status: FlowStatus; mappedStages: StageInfo[]; label: string } {
  if (room.key === "reception") {
    if (completedStages >= 1) {
      return {
        status: "completed",
        mappedStages: [],
        label: "HQ Lobby · Started",
      };
    }
    if (currentRoomKey === "reception") {
      return {
        status: "active",
        mappedStages: [],
        label: "HQ Lobby · Here",
      };
    }
    return {
      status: "locked",
      mappedStages: [],
      label: "HQ Lobby · Start Here",
    };
  }

  const mapped = stages.filter((s) => s.room_key === room.key);
  if (mapped.length === 0) {
    return { status: "locked", mappedStages: [], label: "Upcoming" };
  }
  if (mapped.some((s) => s.status === "WAITING_APPROVAL")) {
    return { status: "waiting", mappedStages: mapped, label: "Needs Approval" };
  }
  if (mapped.some((s) => s.status === "ACTIVE")) {
    return { status: "active", mappedStages: mapped, label: "In Progress" };
  }
  if (mapped.every((s) => s.status === "COMPLETED")) {
    return { status: "completed", mappedStages: mapped, label: "Completed" };
  }
  if (mapped.some((s) => s.status === "COMPLETED")) {
    return { status: "partial", mappedStages: mapped, label: "Stage Done · Next Queued" };
  }
  return { status: "locked", mappedStages: mapped, label: "Upcoming" };
}

function getStatusAccent(status: FlowStatus, roomAccent: string): string {
  switch (status) {
    case "completed":
      return "#10B981";
    case "partial":
      return "#34D399";
    case "waiting":
      return "#F59E0B";
    case "active":
      return roomAccent;
    case "locked":
    default:
      return "#94A3B8";
  }
}

export default function OfficeFlowDock({
  stages,
  activeStageRoom,
  currentRoomKey,
}: OfficeFlowDockProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Keep the active room centered in view when the dock scrolls on narrower viewports
  useEffect(() => {
    const focusKey = currentRoomKey || activeStageRoom;
    const el = itemRefs.current[focusKey];
    if (el && trackRef.current && trackRef.current.scrollWidth > trackRef.current.clientWidth + 4) {
      el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [activeStageRoom, currentRoomKey]);

  const completedStages = stages.filter((s) => s.status === "COMPLETED").length;
  const totalStages = stages.length || OFFICE_ROOMS.length;

  // Strictly sequential 01 -> 10 order matching the physical rooms & labels
  const nodes = OFFICE_ROOMS.map((room) => ({
    room,
    ...getRoomFlowState(room, stages, completedStages, currentRoomKey),
  }));

  const hoveredNode = hoveredKey ? nodes.find((n) => n.room.key === hoveredKey) || null : null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: "12px",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
        maxWidth: "97vw",
        zIndex: 12,
        pointerEvents: "none",
      }}
    >
      {/* Floating Hover Detail Tooltip (placed outside scroll container so it never clips) */}
      {hoveredNode && (
        <div
          role="tooltip"
          style={{
            pointerEvents: "none",
            display: "flex",
            alignItems: "center",
            gap: "0.65rem",
            padding: "0.45rem 0.85rem",
            borderRadius: "999px",
            background: "rgba(10, 10, 16, 0.94)",
            border: `1px solid ${getStatusAccent(hoveredNode.status, hoveredNode.room.accent)}66`,
            boxShadow: "0 10px 28px rgba(0, 0, 0, 0.55)",
            backdropFilter: "blur(14px)",
            maxWidth: "min(680px, 92vw)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            animation: "nsgFlowTipIn 0.16s ease-out",
          }}
        >
          <span
            style={{
              fontSize: "0.58rem",
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: getStatusAccent(hoveredNode.status, hoveredNode.room.accent),
              flexShrink: 0,
            }}
          >
            {hoveredNode.room.title}
          </span>
          <span style={{ color: "#3F3F46", fontSize: "0.65rem", flexShrink: 0 }}>•</span>
          <span
            style={{
              fontSize: "0.62rem",
              color: "#D4D4D8",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {hoveredNode.mappedStages.length > 0
              ? hoveredNode.mappedStages.map((s) => s.title).join(" & ")
              : hoveredNode.room.purpose}
          </span>
          <span
            style={{
              fontSize: "0.54rem",
              fontWeight: 800,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              padding: "0.15rem 0.45rem",
              borderRadius: "999px",
              color: getStatusAccent(hoveredNode.status, hoveredNode.room.accent),
              background: `${getStatusAccent(hoveredNode.status, hoveredNode.room.accent)}1F`,
              border: `1px solid ${getStatusAccent(hoveredNode.status, hoveredNode.room.accent)}44`,
              flexShrink: 0,
            }}
          >
            {currentRoomKey === hoveredNode.room.key ? `Here · ${hoveredNode.label}` : hoveredNode.label}
          </span>
        </div>
      )}

      {/* Read-Only Horizontal Workflow Progress Bar */}
      <div
        role="region"
        aria-label="Office workflow progress (read-only)"
        className="nsg-flow-dock"
        ref={trackRef}
        style={{
          pointerEvents: "auto",
          display: "flex",
          alignItems: "center",
          padding: "0.36rem 0.54rem",
          borderRadius: "999px",
          background: "linear-gradient(180deg, rgba(16, 16, 26, 0.95) 0%, rgba(9, 9, 14, 0.96) 100%)",
          border: "1px solid rgba(255, 255, 255, 0.18)",
          boxShadow: "0 12px 34px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
          backdropFilter: "blur(14px)",
          maxWidth: "96vw",
          overflowX: "auto",
          scrollbarWidth: "none",
          cursor: "default",
          userSelect: "none",
        }}
      >
        {/* Static Read-Only Label Badge */}
        <span
          title="Read-only room progress indicator — walk through the office to visit specialists"
          style={{
            marginRight: "0.5rem",
            padding: "0.22rem 0.56rem",
            borderRadius: "999px",
            border: "1px solid rgba(34, 211, 238, 0.42)",
            background: "rgba(34, 211, 238, 0.16)",
            color: "#A5F3FC",
            fontSize: "0.56rem",
            fontWeight: 800,
            letterSpacing: "0.09em",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
            flexShrink: 0,
            cursor: "default",
          }}
        >
          Studio Flow
        </span>

        {nodes.map((node, idx) => {
          const { room, status } = node;
          const isStageRoom = room.key === activeStageRoom;
          const isHere = room.key === currentRoomKey;
          const accent = getStatusAccent(status, room.accent);
          const isActive = status === "active" || status === "waiting" || isStageRoom;
          const isDone = status === "completed";
          const isPartial = status === "partial";

          const nextNode = nodes[idx + 1];
          const prevCompletedOrActive = isDone || isPartial || isActive;
          const nextReached =
            nextNode &&
            (nextNode.status === "completed" ||
              nextNode.status === "partial" ||
              nextNode.status === "active" ||
              nextNode.status === "waiting" ||
              nextNode.room.key === activeStageRoom);
          const connEnergized = prevCompletedOrActive && Boolean(nextReached);
          const connTrailing = (isDone || isPartial) && !nextReached;
          const nextAccent = nextNode ? getStatusAccent(nextNode.status, nextNode.room.accent) : accent;

          return (
            <div key={room.key} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
              <div
                ref={(el) => {
                  itemRefs.current[room.key] = el;
                }}
                onMouseEnter={() => setHoveredKey(room.key)}
                onMouseLeave={() => setHoveredKey((prev) => (prev === room.key ? null : prev))}
                aria-current={isHere ? "location" : isStageRoom ? "step" : undefined}
                title={`${room.title} — ${node.label}`}
                className="nsg-flow-node"
                style={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.36rem",
                  padding: "0.24rem 0.58rem 0.24rem 0.26rem",
                  borderRadius: "999px",
                  fontSize: "0.62rem",
                  fontWeight: isActive || isHere ? 800 : 700,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  cursor: "default",
                  transition: "background 0.2s ease, border-color 0.2s ease",
                  background: isActive
                    ? `linear-gradient(135deg, ${accent}3B 0%, rgba(139, 92, 246, 0.26) 100%)`
                    : isDone
                      ? "rgba(16, 185, 129, 0.14)"
                      : isHere
                        ? "rgba(255, 255, 255, 0.14)"
                        : hoveredKey === room.key
                          ? "rgba(255, 255, 255, 0.08)"
                          : "rgba(255, 255, 255, 0.04)",
                  border: `1px solid ${
                    isActive
                      ? accent
                      : isDone
                        ? "rgba(16, 185, 129, 0.55)"
                        : isHere
                          ? "rgba(255, 255, 255, 0.55)"
                          : "rgba(255, 255, 255, 0.16)"
                  }`,
                  color: isActive || isHere ? "#FFFFFF" : isDone || isPartial ? "#D1FAE5" : "#E4E4E7",
                  boxShadow: isActive
                    ? `0 0 16px ${accent}44, inset 0 1px 0 rgba(255,255,255,0.2)`
                    : isHere
                      ? "0 0 0 1px rgba(255,255,255,0.18)"
                      : "none",
                }}
              >
                {/* Step Number / Status Node Circle */}
                <span
                  style={{
                    position: "relative",
                    width: "20px",
                    height: "20px",
                    borderRadius: "50%",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.55rem",
                    fontWeight: 800,
                    fontVariantNumeric: "tabular-nums",
                    flexShrink: 0,
                    background: isDone
                      ? "#10B981"
                      : isActive
                        ? accent
                        : isPartial
                          ? "rgba(52, 211, 153, 0.3)"
                          : "rgba(255, 255, 255, 0.14)",
                    color: isDone || isActive ? "#09090B" : isPartial ? "#A7F3D0" : "#F4F4F5",
                    border: `1px solid ${
                      isDone ? "#10B981" : isActive ? accent : isPartial ? "#34D399" : "rgba(255,255,255,0.34)"
                    }`,
                    boxShadow: isActive ? `0 0 10px ${accent}99` : "none",
                  }}
                >
                  {isActive && (
                    <span
                      className={status === "waiting" ? "nsg-flow-pulse-amber" : "nsg-flow-pulse"}
                      style={{
                        position: "absolute",
                        inset: "-3px",
                        borderRadius: "50%",
                        border: `1.5px solid ${accent}`,
                        pointerEvents: "none",
                      }}
                    />
                  )}
                  {isDone ? (
                    <Check size={10} strokeWidth={3} />
                  ) : status === "waiting" ? (
                    <Clock size={10} strokeWidth={2.5} />
                  ) : (
                    <span
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: isActive ? "#09090B" : isPartial ? "#A7F3D0" : room.accent,
                      }}
                    />
                  )}
                </span>

                <span>{room.shortTitle}</span>

                {status === "active" && isStageRoom && (
                  <Sparkles size={9} color={accent} style={{ flexShrink: 0, opacity: 0.95 }} />
                )}

                {/* Crisp dot indicating player's current physical room if different from highlight */}
                {isHere && !isActive && (
                  <span
                    style={{
                      width: "4px",
                      height: "4px",
                      borderRadius: "50%",
                      background: "#FFFFFF",
                      marginLeft: "1px",
                      flexShrink: 0,
                    }}
                  />
                )}
              </div>

              {/* Directional Flow Connector */}
              {idx < nodes.length - 1 && (
                <div
                  aria-hidden="true"
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    width: "16px",
                    margin: "0 1px",
                    flexShrink: 0,
                  }}
                >
                  <span
                    className={connEnergized ? "nsg-flow-line-active" : undefined}
                    style={{
                      display: "block",
                      width: "100%",
                      height: connEnergized ? "2px" : "1.5px",
                      borderRadius: "2px",
                      background: connEnergized
                        ? `linear-gradient(90deg, ${accent}, ${nextAccent}, ${accent})`
                        : connTrailing
                          ? `linear-gradient(90deg, ${accent}AA, rgba(255,255,255,0.28))`
                          : "rgba(255, 255, 255, 0.32)",
                      boxShadow: connEnergized ? `0 0 8px ${nextAccent}66` : "none",
                    }}
                  />
                  <ChevronRight
                    size={10}
                    strokeWidth={connEnergized ? 2.6 : 2.2}
                    style={{
                      position: "absolute",
                      right: "-3px",
                      color: connEnergized ? nextAccent : connTrailing ? `${accent}CC` : "rgba(255,255,255,0.52)",
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}

        {/* Compact Progress Counter Cap */}
        <div
          title={`${completedStages} of ${totalStages} workflow stages completed`}
          style={{
            marginLeft: "0.45rem",
            paddingLeft: "0.52rem",
            paddingRight: "0.24rem",
            borderLeft: "1px solid rgba(255,255,255,0.24)",
            fontSize: "0.58rem",
            fontWeight: 800,
            letterSpacing: "0.06em",
            fontVariantNumeric: "tabular-nums",
            color: completedStages === totalStages ? "#6EE7B7" : "#E4E4E7",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {completedStages}/{totalStages} done
        </div>
      </div>

      <style>{`
        .nsg-flow-dock::-webkit-scrollbar {
          display: none;
        }
        .nsg-flow-node:focus-visible {
          outline: 2px solid #22D3EE;
          outline-offset: 2px;
        }
        .nsg-flow-pulse {
          animation: nsgFlowPulse 1.9s ease-out infinite;
        }
        .nsg-flow-pulse-amber {
          animation: nsgFlowPulse 1.15s ease-out infinite;
        }
        .nsg-flow-line-active {
          background-size: 200% 100%;
          animation: nsgFlowShimmer 1.8s linear infinite;
        }
        @keyframes nsgFlowPulse {
          0% { transform: scale(0.95); opacity: 0.85; }
          75% { transform: scale(1.45); opacity: 0; }
          100% { transform: scale(1.45); opacity: 0; }
        }
        @keyframes nsgFlowShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: 0% 0; }
        }
        @keyframes nsgFlowTipIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
