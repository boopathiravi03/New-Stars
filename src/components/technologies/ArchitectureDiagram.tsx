import { useState } from "react";
import { ARCHITECTURE_LAYERS } from "../../data/technologies";

export default function ArchitectureDiagram() {
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);

  const activeLayer = ARCHITECTURE_LAYERS[hoveredIdx] || ARCHITECTURE_LAYERS[0];

  return (
    <section
      style={{
        padding: "clamp(5rem, 10vh, 8.5rem) clamp(1.5rem, 5vw, 5.5rem)",
        maxWidth: "1400px",
        margin: "0 auto",
        boxSizing: "border-box",
      }}
    >
      {/* Section Header */}
      <div style={{ marginBottom: "clamp(3rem, 6vh, 4.5rem)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
          <span
            style={{
              fontSize: "0.62rem",
              fontWeight: 800,
              letterSpacing: "0.22em",
              color: "#BE6C11",
              textTransform: "uppercase",
            }}
          >
            INTERCONNECTED TOPOLOGY
          </span>
          <span style={{ height: "1px", width: "40px", background: "#BE6C11", opacity: 0.4 }} />
          <span
            style={{
              fontSize: "0.58rem",
              fontWeight: 600,
              letterSpacing: "0.14em",
              color: "#4A5B4D",
              textTransform: "uppercase",
            }}
          >
            HOLISTIC SYSTEM ARCHITECTURE
          </span>
        </div>

        <h2
          style={{
            fontSize: "clamp(2.4rem, 5.2vw, 4.4rem)",
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: "-0.03em",
            color: "#1F3123",
            textTransform: "uppercase",
            margin: "0 0 1.25rem 0",
          }}
        >
          HOW TECHNOLOGIES<br />
          WORK TOGETHER.
        </h2>

        <p
          style={{
            fontSize: "0.95rem",
            lineHeight: 1.6,
            color: "#445648",
            maxWidth: "600px",
            margin: 0,
          }}
        >
          Every component in a New Stars build is intentionally integrated. Hover or click any layer to inspect interface contracts and cross-tier dependencies.
        </p>
      </div>

      {/* Interactive Two-Column Architecture Workbench */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 1fr",
          gap: "clamp(2rem, 4vw, 4rem)",
          alignItems: "start",
        }}
        className="arch-diagram-grid"
      >
        {/* Left Column: Stacked Interactive Layers */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          {ARCHITECTURE_LAYERS.map((layer, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={layer.id}
                onMouseEnter={() => setHoveredIdx(idx)}
                onClick={() => setHoveredIdx(idx)}
                style={{
                  position: "relative",
                  background: isHovered ? "#FBF7EF" : "#F6EFE2",
                  border: `1px solid ${isHovered ? "#BE6C11" : "#E2E5EA"}`,
                  borderRadius: "3px",
                  padding: "1.1rem 1.4rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  boxShadow: isHovered ? "0 4px 20px rgba(190, 108, 17, 0.08)" : "none",
                  transition: "all 0.25s ease",
                  transform: isHovered ? "translateX(4px)" : "none",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <span
                    style={{
                      fontSize: "0.6rem",
                      fontWeight: 800,
                      color: isHovered ? "#BE6C11" : "#4A5B4D",
                      letterSpacing: "0.14em",
                    }}
                  >
                    0{idx + 1}
                  </span>

                  <div>
                    <h3
                      style={{
                        fontSize: "0.95rem",
                        fontWeight: 800,
                        letterSpacing: "0.06em",
                        color: isHovered ? "#1F3123" : "#4A4F5B",
                        textTransform: "uppercase",
                        margin: 0,
                      }}
                    >
                      {layer.name}
                    </h3>
                    <div style={{ fontSize: "0.68rem", color: "#4A5B4D", marginTop: "0.2rem" }}>
                      {layer.subTitle}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span
                    style={{
                      fontSize: "0.54rem",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      color: isHovered ? "#BE6C11" : "transparent",
                      textTransform: "uppercase",
                    }}
                  >
                    INSPECT
                  </span>
                  <span style={{ color: isHovered ? "#BE6C11" : "#4A5B4D", fontSize: "0.9rem" }}>
                    →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Layer Deep-Dive Sticky Inspector */}
        <div
          style={{
            position: "sticky",
            top: "120px",
            background: "#FBF7EF",
            border: "1px solid #E2E5EA",
            borderRadius: "4px",
            padding: "clamp(2rem, 3.5vw, 2.75rem)",
            boxShadow: "0 4px 24px rgba(31, 49, 35, 0.03)",
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1rem" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#BE6C11" }} />
            <span
              style={{
                fontSize: "0.58rem",
                fontWeight: 800,
                letterSpacing: "0.2em",
                color: "#BE6C11",
                textTransform: "uppercase",
              }}
            >
              LAYER INSPECTOR // 0{hoveredIdx + 1}
            </span>
          </div>

          <h3
            style={{
              fontSize: "1.75rem",
              fontWeight: 900,
              letterSpacing: "-0.02em",
              color: "#1F3123",
              textTransform: "uppercase",
              margin: "0 0 0.5rem 0",
            }}
          >
            {activeLayer.name}
          </h3>

          <div
            style={{
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "#4A5B4D",
              marginBottom: "1.5rem",
              borderBottom: "1px solid #E2E5EA",
              paddingBottom: "1rem",
            }}
          >
            {activeLayer.subTitle}
          </div>

          <p
            style={{
              fontSize: "0.92rem",
              lineHeight: 1.6,
              color: "#445648",
              margin: "0 0 2rem 0",
            }}
          >
            {activeLayer.description}
          </p>

          <div>
            <div style={{ fontSize: "0.55rem", fontWeight: 800, letterSpacing: "0.18em", color: "#1F3123", textTransform: "uppercase", marginBottom: "0.6rem" }}>
              ACTIVE RUNTIMES & SPECIFICATIONS:
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
              {activeLayer.technologies.map((tech) => (
                <span
                  key={tech}
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "#1F3123",
                    background: "#F6EFE2",
                    border: "1px solid #E2E5EA",
                    padding: "0.35rem 0.75rem",
                    borderRadius: "2px",
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .arch-diagram-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}
