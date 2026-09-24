import { useState } from "react";

export default function TribalLinguaVisual({ interactive = true }: { interactive?: boolean }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: "360px",
        background: "linear-gradient(135deg, #F5F3FF 0%, #F7F8FA 50%, #EFF6FF 100%)",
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
        <line x1="300" y1="65" x2="300" y2="155" stroke={hovered ? "#8B5CF6" : "#CBD5E1"} strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="300" y1="185" x2="190" y2="245" stroke={hovered ? "#3B66FF" : "#CBD5E1"} strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="300" y1="185" x2="410" y2="245" stroke={hovered ? "#8B5CF6" : "#CBD5E1"} strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="190" y1="245" x2="300" y2="305" stroke={hovered ? "#3B66FF" : "#CBD5E1"} strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="410" y1="245" x2="300" y2="305" stroke={hovered ? "#8B5CF6" : "#CBD5E1"} strokeWidth="1.5" strokeDasharray="4 4" />

        {/* Input Node: INDIC SOURCE */}
        <rect x="220" y="42" width="160" height="28" rx="4" fill="#FFFFFF" stroke="#8A909B" strokeWidth="1.2" />
        <text x="300" y="60" textAnchor="middle" fill="#111216" fontSize="8.5" fontWeight="700" letterSpacing="0.14em" fontFamily="Inter, sans-serif">
          INDIC SOURCE SPEECH / TEXT
        </text>

        {/* Center: AI CORE (IndicTrans2 Neural Model) */}
        <circle cx="300" cy="170" r="32" fill="#FFFFFF" stroke={hovered ? "#8B5CF6" : "#3B66FF"} strokeWidth="2" />
        <circle cx="300" cy="170" r="18" fill={hovered ? "rgba(139,92,246,0.12)" : "rgba(59,102,255,0.08)"} />
        <text x="300" y="167" textAnchor="middle" fill="#111216" fontSize="8.5" fontWeight="800" letterSpacing="0.12em" fontFamily="Inter, sans-serif">
          AI CORE
        </text>
        <text x="300" y="179" textAnchor="middle" fill="#8B5CF6" fontSize="6.5" fontWeight="700" letterSpacing="0.08em" fontFamily="Inter, sans-serif">
          IndicTrans2
        </text>

        {/* Intermediate Node Left: HINDI */}
        <circle cx="190" cy="245" r="22" fill="#FFFFFF" stroke="#3B66FF" strokeWidth="1.5" />
        <text x="190" y="243" textAnchor="middle" fill="#111216" fontSize="7.5" fontWeight="800" fontFamily="Inter, sans-serif">
          HINDI
        </text>
        <text x="190" y="253" textAnchor="middle" fill="#3B66FF" fontSize="6.5" fontWeight="600" fontFamily="Inter, sans-serif">
          देवनागरी
        </text>

        {/* Intermediate Node Right: SANTALI */}
        <circle cx="410" cy="245" r="22" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="1.5" />
        <text x="410" y="243" textAnchor="middle" fill="#111216" fontSize="7.5" fontWeight="800" fontFamily="Inter, sans-serif">
          SANTALI
        </text>
        <text x="410" y="253" textAnchor="middle" fill="#8B5CF6" fontSize="6.5" fontWeight="600" fontFamily="Inter, sans-serif">
          ᱥᱟᱱᱛᱟᱲᱤ
        </text>

        {/* Output Node: MULTILINGUAL OUTPUT */}
        <rect x="220" y="295" width="160" height="28" rx="4" fill="#FFFFFF" stroke={hovered ? "#10B981" : "#8A909B"} strokeWidth="1.2" />
        <text x="300" y="313" textAnchor="middle" fill="#111216" fontSize="8.5" fontWeight="700" letterSpacing="0.12em" fontFamily="Inter, sans-serif">
          SYNTHESIZED SPEECH &amp; TEXT
        </text>
      </svg>

      {/* Floating Card: Top Left - Translation Telemetry */}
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
        <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", color: "#8B5CF6", textTransform: "uppercase", display: "block" }}>
          Target Dialect
        </span>
        <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginTop: "2px" }}>
          <span style={{ fontSize: "0.92rem", fontWeight: 800, color: "#111216" }}>Ol Chiki Script</span>
          <span style={{ fontSize: "0.62rem", color: "#8A909B" }}>· 22 Languages</span>
        </div>
      </div>

      {/* Floating Card: Bottom Right - BLEU Score Metric */}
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
        <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.12em", color: "#3B66FF", textTransform: "uppercase", display: "block" }}>
          Inference Latency
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}>
          <span style={{ fontSize: "0.95rem", fontWeight: 900, color: "#111216" }}>180ms</span>
          <span style={{ fontSize: "0.58rem", padding: "1px 5px", background: "rgba(59,102,255,0.08)", color: "#3B66FF", fontWeight: 700, borderRadius: "2px" }}>
            Edge PyTorch
          </span>
        </div>
      </div>
    </div>
  );
}
