import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, MessageSquare } from "lucide-react";
import type { MutableRefObject } from "react";
import type { AgentInfo } from "../types";

interface MobileTouchControlsProps {
  virtualKeysRef: MutableRefObject<Set<string>>;
  nearbyAgent: AgentInfo | null;
  onTalk: (agent: AgentInfo) => void;
}

/**
 * Compact touch D-pad + Talk button shown only on mobile/tablet viewports
 * or coarse-pointer devices so desktop keeps its minimal HUD.
 */
export default function MobileTouchControls({
  virtualKeysRef,
  nearbyAgent,
  onTalk,
}: MobileTouchControlsProps) {
  const press = (key: string) => {
    virtualKeysRef.current.add(key);
  };
  const release = (key: string) => {
    virtualKeysRef.current.delete(key);
  };

  const padBtn = (key: string, label: string, icon: React.ReactNode, area: string) => (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        press(key);
      }}
      onPointerUp={() => release(key)}
      onPointerLeave={() => release(key)}
      onPointerCancel={() => release(key)}
      style={{
        gridArea: area,
        width: "44px",
        height: "44px",
        borderRadius: "12px",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(12, 14, 22, 0.82)",
        border: "1px solid rgba(255, 255, 255, 0.22)",
        color: "#F4F4F5",
        backdropFilter: "blur(10px)",
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
    >
      {icon}
    </button>
  );

  return (
    <div
      className="nsg-touch-controls"
      aria-label="Touch movement controls"
      style={{
        position: "absolute",
        left: "14px",
        bottom: "64px",
        zIndex: 13,
        display: "none",
        gridTemplateAreas: `". up ." "left talk right" ". down ."`,
        gap: "6px",
        alignItems: "center",
        justifyItems: "center",
      }}
    >
      {padBtn("w", "Move up", <ChevronUp size={20} />, "up")}
      {padBtn("a", "Move left", <ChevronLeft size={20} />, "left")}
      <button
        type="button"
        aria-label={nearbyAgent ? `Talk to ${nearbyAgent.name}` : "Walk near a specialist to talk"}
        disabled={!nearbyAgent}
        onClick={(e) => {
          e.stopPropagation();
          if (nearbyAgent) onTalk(nearbyAgent);
        }}
        style={{
          gridArea: "talk",
          width: "44px",
          height: "44px",
          borderRadius: "999px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          background: nearbyAgent ? "linear-gradient(135deg, #8B5CF6, #06B6D4)" : "rgba(12, 14, 22, 0.65)",
          border: nearbyAgent ? "1px solid #67E8F9" : "1px solid rgba(255, 255, 255, 0.14)",
          color: nearbyAgent ? "#FFFFFF" : "#71717A",
          boxShadow: nearbyAgent ? "0 0 16px rgba(34, 211, 238, 0.45)" : "none",
          backdropFilter: "blur(10px)",
          touchAction: "manipulation",
        }}
      >
        <MessageSquare size={17} />
      </button>
      {padBtn("d", "Move right", <ChevronRight size={20} />, "right")}
      {padBtn("s", "Move down", <ChevronDown size={20} />, "down")}
    </div>
  );
}
