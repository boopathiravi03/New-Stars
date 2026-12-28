import { useState } from "react";

export default function TribalLinguaVisual({ interactive = true }: { interactive?: boolean }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: "360px",
        background: "linear-gradient(135deg, #F5F3FF 0%, #F6EFE2 50%, #EFF6FF 100%)",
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
      {/* Network Chords & Node Layout */}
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
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Background Chords */}
        <line id="tl-in" x1="300" y1="70" x2="300" y2="140" stroke={hovered ? "#9E7B4F" : "#B5986D"} strokeWidth="1.5" strokeDasharray="4 4" />
        <line id="tl-l1" x1="278" y1="194" x2="208" y2="232" stroke={hovered ? "#BE6C11" : "#B5986D"} strokeWidth="1.5" strokeDasharray="4 4" />
        <line id="tl-r1" x1="322" y1="194" x2="392" y2="232" stroke={hovered ? "#9E7B4F" : "#B5986D"} strokeWidth="1.5" strokeDasharray="4 4" />
        <line id="tl-l2" x1="208" y1="260" x2="280" y2="296" stroke={hovered ? "#BE6C11" : "#B5986D"} strokeWidth="1.5" strokeDasharray="4 4" />
        <line id="tl-r2" x1="392" y1="260" x2="320" y2="296" stroke={hovered ? "#9E7B4F" : "#B5986D"} strokeWidth="1.5" strokeDasharray="4 4" />

        {/* Flowing neural signal particles */}
        <circle r="3" fill="#BE6C11" opacity="0.9">
          <animateMotion dur="2.2s" repeatCount="indefinite" path="M300 70 L300 140" />
        </circle>
        <circle r="3" fill="#BE6C11" opacity="0.88">
          <animateMotion dur="2.6s" begin="0.7s" repeatCount="indefinite" path="M278 194 L208 232" />
        </circle>
        <circle r="3" fill="#9E7B4F" opacity="0.88">
          <animateMotion dur="2.6s" begin="1.1s" repeatCount="indefinite" path="M322 194 L392 232" />
        </circle>
        <circle r="2.8" fill="#BE6C11" opacity="0.82">
          <animateMotion dur="2.4s" begin="1.6s" repeatCount="indefinite" path="M208 260 L280 296" />
        </circle>
        <circle r="2.8" fill="#9E7B4F" opacity="0.82">
          <animateMotion dur="2.4s" begin="1.9s" repeatCount="indefinite" path="M392 260 L320 296" />
        </circle>

        {/* Input Node: INDIC SOURCE */}
        <rect x="220" y="42" width="160" height="28" rx="4" fill="#FBF7EF" stroke="#6B7465" strokeWidth="1.2" />
        <text x="300" y="60" textAnchor="middle" fill="#1F3123" fontSize="8.5" fontWeight="700" letterSpacing="0.14em" fontFamily="Inter, sans-serif">
          INDIC SOURCE SPEECH / TEXT
        </text>

        {/* Center: AI CORE with breathing neural ripple */}
        <circle cx="300" cy="170" r="32" fill="none" stroke="#BE6C11" strokeWidth="1.3" opacity="0.45">
          <animate attributeName="r" values="32;48;32" dur="3.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.45;0;0.45" dur="3.4s" repeatCount="indefinite" />
        </circle>
        <circle cx="300" cy="170" r="32" fill="#FBF7EF" stroke={hovered ? "#9E7B4F" : "#BE6C11"} strokeWidth="2" />
        <circle cx="300" cy="170" r="18" fill={hovered ? "rgba(207,172,127,0.12)" : "rgba(190,108,17,0.08)"} />
        <text x="300" y="167" textAnchor="middle" fill="#1F3123" fontSize="8.5" fontWeight="800" letterSpacing="0.12em" fontFamily="Inter, sans-serif">
          AI CORE
        </text>
        <text x="300" y="179" textAnchor="middle" fill="#9E7B4F" fontSize="6.5" fontWeight="700" letterSpacing="0.08em" fontFamily="Inter, sans-serif">
          IndicTrans2
        </text>

        {/* Intermediate Node Left: HINDI */}
        <circle cx="190" cy="245" r="22" fill="#FBF7EF" stroke="#BE6C11" strokeWidth="1.5" />
        <text x="190" y="243" textAnchor="middle" fill="#1F3123" fontSize="7.5" fontWeight="800" fontFamily="Inter, sans-serif">
          HINDI
        </text>
        <text x="190" y="253" textAnchor="middle" fill="#BE6C11" fontSize="6.5" fontWeight="600" fontFamily="Inter, sans-serif">
          देवनागरी
        </text>

        {/* Intermediate Node Right: SANTALI */}
        <circle cx="410" cy="245" r="22" fill="#FBF7EF" stroke="#9E7B4F" strokeWidth="1.5" />
        <text x="410" y="243" textAnchor="middle" fill="#1F3123" fontSize="7.5" fontWeight="800" fontFamily="Inter, sans-serif">
          SANTALI
        </text>
        <text x="410" y="253" textAnchor="middle" fill="#9E7B4F" fontSize="6.5" fontWeight="600" fontFamily="Inter, sans-serif">
          ᱥᱟᱱᱛᱟᱲᱤ
        </text>

        {/* Output Node: MULTILINGUAL OUTPUT */}
        <rect x="220" y="295" width="160" height="28" rx="4" fill="#FBF7EF" stroke={hovered ? "#10B981" : "#6B7465"} strokeWidth="1.2" />
        <text x="300" y="313" textAnchor="middle" fill="#1F3123" fontSize="8.5" fontWeight="700" letterSpacing="0.12em" fontFamily="Inter, sans-serif">
          SYNTHESIZED SPEECH &amp; TEXT
        </text>
      </svg>

      {/* Floating Card: Top Left - Translation Telemetry */}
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
        <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", color: "#9E7B4F", textTransform: "uppercase", display: "block" }}>
          Target Dialect
        </span>
        <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "2px" }}>
          <span style={{ fontSize: "0.92rem", fontWeight: 800, color: "#1F3123" }}>Ol Chiki Script</span>
          <span style={{ fontSize: "0.62rem", color: "#6B7465" }}>· 22 Languages</span>
        </div>
      </div>

      {/* Floating Card: Bottom Right - BLEU Score Metric */}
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
        <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", color: "#BE6C11", textTransform: "uppercase", display: "block" }}>
          Inference Latency
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}>
          <span style={{ fontSize: "0.95rem", fontWeight: 900, color: "#1F3123" }}>180ms</span>
          <span style={{ fontSize: "0.58rem", padding: "1px 5px", background: "rgba(190,108,17,0.08)", color: "#BE6C11", fontWeight: 700, borderRadius: "2px" }}>
            Edge PyTorch
          </span>
        </div>
      </div>
    </div>
  );
}
