import { useState } from "react";

const SATELLITES = [
  { id: "ai",         label: "AI & ML",      angle: 0,   desc: "Autonomous LLMs, Vector Databases & Predictive Analytics" },
  { id: "web",        label: "WEB",          angle: 51,  desc: "Next.js, TypeScript & Headless Reactive Frameworks" },
  { id: "mobile",     label: "MOBILE",       angle: 103, desc: "React Native, Flutter & Native Cross-Platform SDKs" },
  { id: "cloud",      label: "CLOUD",        angle: 154, desc: "Kubernetes, Docker, Multi-Region Serverless Gateways" },
  { id: "data",       label: "DATA",         angle: 206, desc: "PostgreSQL, TimescaleDB & Streaming Kafka Brokers" },
  { id: "automation", label: "AUTOMATION",   angle: 257, desc: "Agentic Workflows, Task Orchestration & Webhooks" },
  { id: "api",        label: "API & MESH",   angle: 309, desc: "High-Throughput GraphQL, gRPC & REST Gateways" },
];

export default function TechnologyEcosystemSection() {
  const [activeSat, setActiveSat] = useState<string | null>(null);

  return (
    <section
      id="ecosystem"
      style={{
        background: "#F7F8FA",
        padding: "clamp(6rem, 12vh, 10rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
        borderTop: "1px solid #E4E7EC",
        overflow: "hidden",
      }}
      aria-label="Connected by Technology"
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto", textAlign: "center" }}>
        {/* Section Header */}
        <p
          style={{
            fontSize: "0.6rem",
            fontWeight: 700,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#3B66FF",
            marginBottom: "1rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <span style={{ display: "inline-block", width: "18px", height: "1px", background: "#3B66FF" }} />
          Architectural Foundation
          <span style={{ display: "inline-block", width: "18px", height: "1px", background: "#3B66FF" }} />
        </p>

        <h2
          style={{
            fontSize: "clamp(2.5rem, 6vw, 5.25rem)",
            fontWeight: 900,
            letterSpacing: "-0.035em",
            lineHeight: 0.93,
            color: "#111216",
            textTransform: "uppercase",
            margin: "0 0 1.25rem",
          }}
        >
          CONNECTED<br />
          BY TECHNOLOGY.
        </h2>

        <p
          style={{
            fontSize: "clamp(0.95rem, 1.3vw, 1.12rem)",
            lineHeight: 1.65,
            color: "#5F6470",
            maxWidth: "540px",
            margin: "0 auto clamp(3.5rem, 6vh, 5rem)",
          }}
        >
          A unified, cross-domain engineering architecture designed to power cohesive digital ecosystems without technical fragmentation.
        </p>

        {/* Central Procedural Ecosystem Interactive Visual */}
        <div
          style={{
            position: "relative",
            maxWidth: "760px",
            height: "440px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* SVG Connection Chords */}
          <svg
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
            }}
            viewBox="0 0 760 440"
            fill="none"
          >
            {/* Concentric rings */}
            <circle cx="380" cy="220" r="170" stroke="#E4E7EC" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="380" cy="220" r="100" stroke="#EEF0F4" strokeWidth="1" />

            {/* Chords to each satellite */}
            {SATELLITES.map((sat) => {
              const rad = (sat.angle * Math.PI) / 180;
              const x = 380 + Math.cos(rad) * 170;
              const y = 220 + Math.sin(rad) * 150;
              const isActive = activeSat === sat.id;

              return (
                <line
                  key={sat.id}
                  x1="380"
                  y1="220"
                  x2={x}
                  y2={y}
                  stroke={isActive ? "#3B66FF" : "#CBD5E1"}
                  strokeWidth={isActive ? "2" : "1.2"}
                  strokeDasharray={isActive ? "none" : "3 3"}
                  style={{ transition: "stroke 0.25s ease, stroke-width 0.25s ease" }}
                />
              );
            })}
          </svg>

          {/* Central Technology Nucleus Node */}
          <div
            style={{
              position: "relative",
              zIndex: 10,
              width: "110px",
              height: "110px",
              borderRadius: "50%",
              background: "#FFFFFF",
              border: "2px solid #111216",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 8px 30px rgba(17, 18, 22, 0.08)",
            }}
          >
            <span style={{ fontSize: "0.6rem", fontWeight: 800, letterSpacing: "0.14em", color: "#3B66FF", textTransform: "uppercase" }}>
              NEW STARS
            </span>
            <span style={{ fontSize: "0.85rem", fontWeight: 900, color: "#111216", letterSpacing: "0.06em", textTransform: "uppercase", marginTop: "2px" }}>
              NUCLEUS
            </span>
          </div>

          {/* 7 Orbiting Satellites */}
          {SATELLITES.map((sat) => {
            const rad = (sat.angle * Math.PI) / 180;
            // 760 x 440 box: center is (380, 220)
            const x = 380 + Math.cos(rad) * 170;
            const y = 220 + Math.sin(rad) * 150;
            const isActive = activeSat === sat.id;

            return (
              <button
                key={sat.id}
                onMouseEnter={() => setActiveSat(sat.id)}
                onMouseLeave={() => setActiveSat(null)}
                style={{
                  position: "absolute",
                  left: `${(x / 760) * 100}%`,
                  top: `${(y / 440) * 100}%`,
                  transform: "translate(-50%, -50%)",
                  zIndex: 12,
                  padding: "6px 12px",
                  background: isActive ? "#111216" : "#FFFFFF",
                  border: isActive ? "1px solid #111216" : "1px solid #E4E7EC",
                  borderRadius: "3px",
                  boxShadow: isActive ? "0 6px 20px rgba(17, 18, 22, 0.15)" : "0 2px 8px rgba(17, 18, 22, 0.03)",
                  cursor: "pointer",
                  transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                  whiteSpace: "nowrap",
                }}
              >
                <span
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 800,
                    letterSpacing: "0.12em",
                    color: isActive ? "#FFFFFF" : "#111216",
                    textTransform: "uppercase",
                  }}
                >
                  {sat.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Satellite Details Tooltip / Card */}
        <div style={{ height: "40px", marginTop: "1rem" }}>
          {activeSat ? (
            <p style={{ fontSize: "0.85rem", color: "#3B66FF", fontWeight: 700, margin: 0, letterSpacing: "0.04em" }}>
              {SATELLITES.find((s) => s.id === activeSat)?.desc}
            </p>
          ) : (
            <p style={{ fontSize: "0.78rem", color: "#8A909B", margin: 0 }}>
              Hover over any node to inspect integrated technical capabilities
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
