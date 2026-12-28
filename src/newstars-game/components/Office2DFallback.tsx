import { OFFICE_ROOMS, STATE_COLORS } from "../rooms";
import type { AgentInfo } from "../types";

interface Office2DFallbackProps {
  agents: AgentInfo[];
  selectedAgentKey: string | null;
  activeStageRoom: string;
  onSelectAgent: (agent: AgentInfo) => void;
  onJumpRoom: (roomKey: string) => void;
}

/**
 * High-performance 2D SVG interactive floorplan fallback for devices without WebGL.
 * Shares the exact same real-time backend state as the 3D Virtual Office.
 */
export default function Office2DFallback({
  agents,
  selectedAgentKey,
  activeStageRoom,
  onSelectAgent,
  onJumpRoom,
}: Office2DFallbackProps) {
  const toX = (x: number) => (x + 22) * 18;
  const toY = (z: number) => (z + 21) * 13;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "radial-gradient(ellipse at 50% 45%, #13131E 0%, #09090B 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        overflow: "auto",
      }}
    >
      <svg
        viewBox="0 0 800 660"
        style={{ width: "100%", maxWidth: "960px", height: "auto" }}
      >
        {OFFICE_ROOMS.map((r) => {
          const x = toX(r.center[0] - r.size[0] / 2);
          const y = toY(r.center[2] - r.size[1] / 2);
          const w = r.size[0] * 18;
          const h = r.size[1] * 13;
          const active = r.key === activeStageRoom;
          return (
            <g key={r.key} onClick={() => onJumpRoom(r.key)} style={{ cursor: "pointer" }}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx="8"
                fill={active ? "rgba(139, 92, 246, 0.16)" : "rgba(24, 24, 34, 0.85)"}
                stroke={active ? r.accent : "rgba(255,255,255,0.16)"}
                strokeWidth={active ? 2 : 1}
              />
              <text
                x={x + w / 2}
                y={y + 20}
                textAnchor="middle"
                fill={active ? "#FFFFFF" : "#A1A1AA"}
                fontSize="10"
                fontWeight="800"
                letterSpacing="1.5"
                fontFamily="Inter, system-ui, sans-serif"
              >
                {r.shortTitle.toUpperCase()}
              </text>
            </g>
          );
        })}

        {agents.map((ag) => {
          const x = toX(ag.target_pos[0]);
          const y = toY(ag.target_pos[2]);
          const col = STATE_COLORS[ag.state] || "#94A3B8";
          const sel = ag.agent_key === selectedAgentKey;
          return (
            <g key={ag.agent_key} onClick={() => onSelectAgent(ag)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy={y} r={sel ? 14 : 10} fill={col} opacity="0.22" />
              <circle cx={x} cy={y} r={sel ? 8 : 6} fill={col} stroke="#FFFFFF" strokeWidth={sel ? 2 : 1} />
              <text
                x={x}
                y={y + 18}
                textAnchor="middle"
                fill="#E4E4E7"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="Inter, system-ui, sans-serif"
              >
                {ag.name.split(" ")[0]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
