import { useState } from "react";

export default function VissionHealthVisual({ interactive = true }: { interactive?: boolean }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: "360px",
        background: "linear-gradient(135deg, #F0FDFA 0%, #F6EFE2 50%, #F5F3FF 100%)",
        border: "1px solid #DECDB0",
        borderRadius: "6px",
        overflow: "hidden",
        padding: "2rem",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
    >
      {/* Background Subtle Waveform / Telemetry Graph */}
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
        viewBox="0 0 600 360"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          id="vh-wave-1"
          d="M0 220 C100 210, 150 240, 200 200 C250 160, 280 140, 310 180 C340 220, 370 250, 420 190 C470 130, 520 210, 600 200"
          stroke="rgba(13, 148, 136, 0.28)"
          strokeWidth="2"
          strokeDasharray="12 8"
          fill="none"
        >
          <animate attributeName="stroke-dashoffset" from="40" to="0" dur="3.6s" repeatCount="indefinite" />
        </path>
        <path
          d="M0 240 C120 230, 180 260, 240 220 C300 180, 330 160, 360 200 C390 240, 420 260, 480 210 C540 160, 570 220, 600 220"
          stroke="rgba(207, 172, 127, 0.24)"
          strokeWidth="1.5"
          strokeDasharray="8 10"
          fill="none"
        >
          <animate attributeName="stroke-dashoffset" from="0" to="36" dur="4.2s" repeatCount="indefinite" />
        </path>
        <circle r="3.5" fill="#0D9488" opacity="0.7">
          <animateMotion dur="5.2s" repeatCount="indefinite">
            <mpath href="#vh-wave-1" />
          </animateMotion>
        </circle>
      </svg>

      {/* Main Center UI Card: AI Patient Health Assessment */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          background: "#FBF7EF",
          border: hovered ? "1px solid #0D9488" : "1px solid #DECDB0",
          borderRadius: "6px",
          padding: "1.5rem",
          boxShadow: hovered
            ? "0 12px 32px rgba(13, 148, 136, 0.12)"
            : "0 6px 20px rgba(31, 49, 35, 0.05)",
          maxWidth: "340px",
          width: "100%",
          transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          transform: hovered ? "scale(1.02)" : "scale(1)",
        }}
      >
        {/* Header: Patient Profile */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #E7DBC5", paddingBottom: "0.75rem", marginBottom: "0.85rem" }}>
          <div>
            <h4 style={{ margin: 0, fontSize: "0.88rem", fontWeight: 800, color: "#1F3123" }}>Rukmini Devi</h4>
            <span style={{ fontSize: "0.62rem", color: "#6B7465", fontWeight: 600 }}>Age 42 · Ward #3 · ID #VH-4091</span>
          </div>
          <span style={{ padding: "2px 7px", background: "rgba(13, 148, 136, 0.1)", color: "#0D9488", fontSize: "0.58rem", fontWeight: 700, borderRadius: "2px", textTransform: "uppercase" }}>
            TRIAGE PASS
          </span>
        </div>

        {/* AI Health Risk Assessment Indicator */}
        <div style={{ marginBottom: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "4px" }}>
            <span style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#445648" }}>
              AI Risk Screening
            </span>
            <span style={{ fontSize: "0.68rem", fontWeight: 800, color: "#0D9488" }}>
              Low (Score: 0.14)
            </span>
          </div>
          <div style={{ height: "4px", background: "#E7DBC5", borderRadius: "2px", overflow: "hidden" }}>
            <div style={{ width: "24%", height: "100%", background: "#0D9488", borderRadius: "2px" }} />
          </div>
        </div>

        {/* Vitals Telemetry Row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
          <div style={{ background: "#F8FAFC", padding: "6px 10px", borderRadius: "3px", border: "1px solid #E2E8F0" }}>
            <span style={{ fontSize: "0.55rem", color: "#64748B", fontWeight: 600, textTransform: "uppercase", display: "block" }}>BP / SBP</span>
            <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "#1F3123" }}>118 / 78</span>
          </div>
          <div style={{ background: "#F8FAFC", padding: "6px 10px", borderRadius: "3px", border: "1px solid #E2E8F0" }}>
            <span style={{ fontSize: "0.55rem", color: "#64748B", fontWeight: 600, textTransform: "uppercase", display: "block" }}>SpO2 / Pulse</span>
            <span style={{ fontSize: "0.85rem", fontWeight: 800, color: "#1F3123" }}>98% · 74 bpm</span>
          </div>
        </div>
      </div>

      {/* Floating Card: Top Left - ASHA Worker Workflow Tracker */}
      <div
        style={{
          position: "absolute",
          top: "16px",
          left: "18px",
          background: "#FBF7EF",
          border: "1px solid #DECDB0",
          borderRadius: "4px",
          padding: "10px 14px",
          boxShadow: "0 4px 14px rgba(31, 49, 35, 0.05)",
          transform: hovered ? "translateY(-3px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 2,
        }}
      >
        <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", color: "#0D9488", textTransform: "uppercase", display: "block" }}>
          ASHA Field Companion
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "3px" }}>
          <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#0D9488" }} />
          <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#1F3123" }}>Step 3 of 4: Vitals Logged</span>
        </div>
      </div>

      {/* Floating Card: Bottom Right - PHC Central Telemetry Dashboard */}
      <div
        style={{
          position: "absolute",
          bottom: "16px",
          right: "18px",
          background: "#FBF7EF",
          border: "1px solid #DECDB0",
          borderRadius: "4px",
          padding: "10px 14px",
          boxShadow: "0 4px 14px rgba(31, 49, 35, 0.05)",
          transform: hovered ? "translateY(3px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 2,
        }}
      >
        <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", color: "#9E7B4F", textTransform: "uppercase", display: "block" }}>
          PHC Telemetry Node
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "3px" }}>
          <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#1F3123" }}>14 Sub-Centers Active</span>
          <span style={{ fontSize: "0.58rem", padding: "1px 5px", background: "rgba(207,172,127,0.1)", color: "#9E7B4F", fontWeight: 700, borderRadius: "2px" }}>
            Live Sync
          </span>
        </div>
      </div>
    </div>
  );
}
