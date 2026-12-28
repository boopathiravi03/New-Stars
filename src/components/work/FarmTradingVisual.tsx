import { useState } from "react";

export default function FarmTradingVisual({ interactive = true }: { interactive?: boolean }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "16 / 10",
        minHeight: "340px",
        background: "linear-gradient(135deg, #FBF7EF 0%, #F3EAD8 60%, #EDE1CC 100%)",
        borderRadius: "6px",
        overflow: "hidden",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onMouseEnter={() => interactive && setHovered(true)}
      onMouseLeave={() => interactive && setHovered(false)}
    >
      {/* Background Supply Chain Network Graph — positioned safely inside the 4 corner cards */}
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
        viewBox="0 0 600 375"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Subtle coordinate guide lines */}
        <line x1="60" y1="188" x2="540" y2="188" stroke="#DECDB0" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="300" y1="45" x2="300" y2="330" stroke="#DECDB0" strokeWidth="1" strokeDasharray="4 4" />

        {/* Connection paths from Center (300, 188) to Nodes */}
        <path
          id="ft-path-pickup"
          d="M300 188 Q242 152 195 142"
          stroke={hovered ? "#1F3123" : "#B5986D"}
          strokeWidth="1.6"
          strokeDasharray="6 4"
        />
        <path
          id="ft-path-dealer"
          d="M300 188 Q358 152 405 142"
          stroke={hovered ? "#BE6C11" : "#B5986D"}
          strokeWidth="1.6"
          strokeDasharray="6 4"
        />
        <path
          id="ft-path-services"
          d="M300 188 L300 282"
          stroke={hovered ? "#047857" : "#B5986D"}
          strokeWidth="1.6"
          strokeDasharray="6 4"
        />

        {/* Travelling light particles along supply-chain connections */}
        <circle r="3.5" fill="#BE6C11" opacity="0.9">
          <animateMotion dur="3.4s" repeatCount="indefinite">
            <mpath href="#ft-path-dealer" />
          </animateMotion>
        </circle>
        <circle r="3.2" fill="#047857" opacity="0.85">
          <animateMotion dur="3.8s" begin="0.8s" repeatCount="indefinite">
            <mpath href="#ft-path-pickup" />
          </animateMotion>
        </circle>
        <circle r="3.2" fill="#047857" opacity="0.85">
          <animateMotion dur="3.1s" begin="1.4s" repeatCount="indefinite">
            <mpath href="#ft-path-services" />
          </animateMotion>
        </circle>

        {/* Center Node: FARMER with gentle expanding ripple */}
        <circle cx="300" cy="188" r="32" fill="none" stroke="#047857" strokeWidth="1.4" opacity="0.45">
          <animate attributeName="r" values="32;48;32" dur="3.6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.48;0;0.48" dur="3.6s" repeatCount="indefinite" />
        </circle>
        <circle cx="300" cy="188" r="32" fill="#FBF7EF" stroke="#047857" strokeWidth="2.5" />
        <circle cx="300" cy="188" r="22" fill="rgba(4, 120, 87, 0.1)" />
        <text
          x="300"
          y="191.5"
          textAnchor="middle"
          fill="#1F3123"
          fontSize="9"
          fontWeight="800"
          letterSpacing="0.08em"
          fontFamily="Inter, system-ui, sans-serif"
        >
          FARMER
        </text>

        {/* Peripheral Node 1: PICKUP (clear of top-left card) */}
        <circle cx="195" cy="142" r="26" fill="#FBF7EF" stroke="#445648" strokeWidth="1.6" />
        <text
          x="195"
          y="145"
          textAnchor="middle"
          fill="#1F3123"
          fontSize="7.4"
          fontWeight="700"
          letterSpacing="0.06em"
          fontFamily="Inter, system-ui, sans-serif"
        >
          PICKUP
        </text>

        {/* Peripheral Node 2: DEALER (clear of top-right card) */}
        <circle cx="405" cy="142" r="26" fill="#FBF7EF" stroke="#BE6C11" strokeWidth="1.6" />
        <text
          x="405"
          y="145"
          textAnchor="middle"
          fill="#BE6C11"
          fontSize="7.4"
          fontWeight="700"
          letterSpacing="0.06em"
          fontFamily="Inter, system-ui, sans-serif"
        >
          DEALER
        </text>

        {/* Peripheral Node 3: SERVICES (wider circle so text fits comfortably) */}
        <circle cx="300" cy="282" r="28" fill="#FBF7EF" stroke="#047857" strokeWidth="1.6" />
        <text
          x="300"
          y="285"
          textAnchor="middle"
          fill="#047857"
          fontSize="7"
          fontWeight="700"
          letterSpacing="0.05em"
          fontFamily="Inter, system-ui, sans-serif"
        >
          SERVICES
        </text>
      </svg>

      {/* Top Left Card: Market Benchmark */}
      <div
        style={{
          position: "absolute",
          top: "14px",
          left: "14px",
          background: "#FBF7EF",
          border: "1px solid #DECDB0",
          borderRadius: "4px",
          padding: "8px 12px",
          boxShadow: "0 4px 12px rgba(31, 49, 35, 0.06)",
          transform: hovered ? "translateY(-2px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 2,
        }}
      >
        <span
          style={{
            fontSize: "0.54rem",
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "#6B7465",
            textTransform: "uppercase",
            display: "block",
          }}
        >
          Market Benchmark
        </span>
        <div style={{ display: "flex", alignItems: "baseline", gap: "5px", marginTop: "2px" }}>
          <span style={{ fontSize: "0.95rem", fontWeight: 900, color: "#1F3123", fontVariantNumeric: "tabular-nums" }}>
            ₹28.50
          </span>
          <span style={{ fontSize: "0.58rem", color: "#445648", fontWeight: 600 }}>/ KG</span>
          <span style={{ fontSize: "0.56rem", color: "#047857", fontWeight: 700, marginLeft: "2px" }}>+4.2%</span>
        </div>
      </div>

      {/* Top Right Card: Verified Dealer */}
      <div
        style={{
          position: "absolute",
          top: "14px",
          right: "14px",
          background: "#FBF7EF",
          border: "1px solid #DECDB0",
          borderRadius: "4px",
          padding: "8px 12px",
          boxShadow: "0 4px 12px rgba(31, 49, 35, 0.06)",
          transform: hovered ? "translateY(-2px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
          <span style={{ fontSize: "0.54rem", fontWeight: 700, letterSpacing: "0.12em", color: "#BE6C11", textTransform: "uppercase" }}>
            Verified Dealer
          </span>
          <span style={{ fontSize: "0.5rem", padding: "1px 5px", background: "rgba(4,120,87,0.1)", color: "#047857", fontWeight: 700, borderRadius: "2px" }}>
            ACCEPTED
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginTop: "2px" }}>
          <span style={{ fontSize: "0.95rem", fontWeight: 900, color: "#1F3123" }}>₹31.20</span>
          <span style={{ fontSize: "0.58rem", color: "#445648" }}>/ KG · 12T Lot</span>
        </div>
      </div>

      {/* Bottom Left Card: AI Demand Forecast */}
      <div
        style={{
          position: "absolute",
          bottom: "14px",
          left: "14px",
          background: "#FBF7EF",
          border: "1px solid #DECDB0",
          borderRadius: "4px",
          padding: "8px 12px",
          boxShadow: "0 4px 12px rgba(31, 49, 35, 0.06)",
          transform: hovered ? "translateY(2px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 2,
        }}
      >
        <span style={{ fontSize: "0.54rem", fontWeight: 700, letterSpacing: "0.12em", color: "#6B7465", textTransform: "uppercase", display: "block" }}>
          AI Demand Forecast
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}>
          <span
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: "#047857",
              animation: "nsDotPulse 2.4s ease-in-out infinite",
            }}
          />
          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#1F3123" }}>Bullish (+14d)</span>
          <span style={{ fontSize: "0.58rem", color: "#6B7465", fontWeight: 600 }}>94% Conf.</span>
        </div>
      </div>

      {/* Bottom Right Card: Produce Tracking */}
      <div
        style={{
          position: "absolute",
          bottom: "14px",
          right: "14px",
          background: "#FBF7EF",
          border: "1px solid #DECDB0",
          borderRadius: "4px",
          padding: "8px 12px",
          boxShadow: "0 4px 12px rgba(31, 49, 35, 0.06)",
          transform: hovered ? "translateY(2px)" : "translateY(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 2,
        }}
      >
        <span style={{ fontSize: "0.54rem", fontWeight: 700, letterSpacing: "0.12em", color: "#6B7465", textTransform: "uppercase", display: "block" }}>
          Produce Tracking
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}>
          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#1F3123" }}>Batch #FT-8924</span>
          <span style={{ fontSize: "0.54rem", padding: "1px 5px", background: "rgba(190,108,17,0.1)", color: "#BE6C11", fontWeight: 700, borderRadius: "2px" }}>
            In Transit
          </span>
        </div>
      </div>
      <style>{`
        @keyframes nsDotPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.45); opacity: 0.5; }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes nsDotPulse { 0%, 100% { transform: scale(1); opacity: 1; } }
        }
      `}</style>
    </div>
  );
}
