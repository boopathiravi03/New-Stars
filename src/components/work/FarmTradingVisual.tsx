import { useState } from "react";

export default function FarmTradingVisual({ interactive = true }: { interactive?: boolean }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: "360px",
        background: "linear-gradient(135deg, #F0FDF4 0%, #F7F8FA 60%, #EEF2F6 100%)",
        border: "1px solid #E4E7EC",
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
      {/* Background Supply Chain Network Grid */}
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
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Subtle coordinate grid lines */}
        <line x1="50" y1="180" x2="550" y2="180" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="300" y1="40" x2="300" y2="320" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" />

        {/* Network connection paths from Center (300, 180) to Nodes */}
        {/* Path to Pickup (160, 90) */}
        <path d="M300 180 Q220 120 160 90" stroke={hovered ? "#10B981" : "#94A3B8"} strokeWidth="1.5" strokeDasharray="6 4" />
        {/* Path to Dealer (440, 90) */}
        <path d="M300 180 Q380 120 440 90" stroke={hovered ? "#3B66FF" : "#94A3B8"} strokeWidth="1.5" strokeDasharray="6 4" />
        {/* Path to Services (300, 290) */}
        <path d="M300 180 L300 290" stroke={hovered ? "#059669" : "#94A3B8"} strokeWidth="1.5" strokeDasharray="6 4" />

        {/* Center Node: FARMER */}
        <circle cx="300" cy="180" r="28" fill="#FFFFFF" stroke="#10B981" strokeWidth="2.5" />
        <circle cx="300" cy="180" r="16" fill="rgba(16, 185, 129, 0.12)" />
        <text x="300" y="184" textAnchor="middle" fill="#111216" fontSize="9" fontWeight="800" letterSpacing="0.1em" fontFamily="Inter, sans-serif">
          FARMER
        </text>

        {/* Peripheral Node 1: PICKUP */}
        <circle cx="160" cy="90" r="20" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
        <text x="160" y="93" textAnchor="middle" fill="#475569" fontSize="7.5" fontWeight="700" letterSpacing="0.08em" fontFamily="Inter, sans-serif">
          PICKUP
        </text>

        {/* Peripheral Node 2: DEALER */}
        <circle cx="440" cy="90" r="20" fill="#FFFFFF" stroke="#3B66FF" strokeWidth="1.5" />
        <text x="440" y="93" textAnchor="middle" fill="#3B66FF" fontSize="7.5" fontWeight="700" letterSpacing="0.08em" fontFamily="Inter, sans-serif">
          DEALER
        </text>

        {/* Peripheral Node 3: SERVICES */}
        <circle cx="300" cy="290" r="20" fill="#FFFFFF" stroke="#059669" strokeWidth="1.5" />
        <text x="300" y="293" textAnchor="middle" fill="#059669" fontSize="7.5" fontWeight="700" letterSpacing="0.08em" fontFamily="Inter, sans-serif">
          SERVICES
        </text>
      </svg>

      {/* Floating UI Fragment 1: Top Left - Market Price Benchmark */}
      <div
        style={{
          position: "absolute",
          top: "16px",
          left: "18px",
          background: "#FFFFFF",
          border: "1px solid #E4E7EC",
          borderRadius: "4px",
          padding: "10px 14px",
          boxShadow: "0 4px 14px rgba(17, 18, 22, 0.05)",
          transform: hovered ? "translateY(-3px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 2,
        }}
      >
        <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", color: "#8A909B", textTransform: "uppercase", display: "block" }}>
          Market Benchmark
        </span>
        <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "2px" }}>
          <span style={{ fontSize: "1.05rem", fontWeight: 900, color: "#111216", fontVariantNumeric: "tabular-nums" }}>
            ₹28.50
          </span>
          <span style={{ fontSize: "0.62rem", color: "#5F6470", fontWeight: 600 }}>/ KG</span>
          <span style={{ fontSize: "0.6rem", color: "#10B981", fontWeight: 700, marginLeft: "4px" }}>+4.2%</span>
        </div>
      </div>

      {/* Floating UI Fragment 2: Top Right - Live Dealer Offer */}
      <div
        style={{
          position: "absolute",
          top: "16px",
          right: "18px",
          background: "#FFFFFF",
          border: "1px solid #E4E7EC",
          borderRadius: "4px",
          padding: "10px 14px",
          boxShadow: "0 4px 14px rgba(17, 18, 22, 0.05)",
          transform: hovered ? "translateY(-3px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
          <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", color: "#3B66FF", textTransform: "uppercase" }}>
            Verified Dealer
          </span>
          <span style={{ fontSize: "0.55rem", padding: "1px 5px", background: "rgba(16,185,129,0.1)", color: "#059669", fontWeight: 700, borderRadius: "2px" }}>
            ACCEPTED
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginTop: "3px" }}>
          <span style={{ fontSize: "1.05rem", fontWeight: 900, color: "#111216" }}>₹31.20</span>
          <span style={{ fontSize: "0.62rem", color: "#5F6470" }}>/ KG · 12T Lot</span>
        </div>
      </div>

      {/* Floating UI Fragment 3: Bottom Left - AI Prediction Telemetry */}
      <div
        style={{
          position: "absolute",
          bottom: "16px",
          left: "18px",
          background: "#FFFFFF",
          border: "1px solid #E4E7EC",
          borderRadius: "4px",
          padding: "10px 14px",
          boxShadow: "0 4px 14px rgba(17, 18, 22, 0.05)",
          transform: hovered ? "translateY(3px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 2,
        }}
      >
        <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", color: "#8A909B", textTransform: "uppercase", display: "block" }}>
          AI Demand Forecast
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "3px" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10B981" }} />
          <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#111216" }}>Bullish (+14d)</span>
          <span style={{ fontSize: "0.62rem", color: "#8A909B", fontWeight: 600 }}>94% Conf.</span>
        </div>
      </div>

      {/* Floating UI Fragment 4: Bottom Right - Produce Tracking Telemetry */}
      <div
        style={{
          position: "absolute",
          bottom: "16px",
          right: "18px",
          background: "#FFFFFF",
          border: "1px solid #E4E7EC",
          borderRadius: "4px",
          padding: "10px 14px",
          boxShadow: "0 4px 14px rgba(17, 18, 22, 0.05)",
          transform: hovered ? "translateY(3px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 2,
        }}
      >
        <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", color: "#8A909B", textTransform: "uppercase", display: "block" }}>
          Produce Tracking
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "3px" }}>
          <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#111216" }}>Batch #FT-8924</span>
          <span style={{ fontSize: "0.58rem", padding: "1px 5px", background: "rgba(59,102,255,0.08)", color: "#3B66FF", fontWeight: 700, borderRadius: "2px" }}>
            In Transit
          </span>
        </div>
      </div>
    </div>
  );
}
