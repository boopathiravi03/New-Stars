import { useEffect, useState } from "react";
import { motion } from "motion/react";

const PIPELINE_NODES = [
  { label: "IDEA", sub: "Raw Concept", color: "#3B66FF" },
  { label: "DISCOVERY", sub: "Signal & Scope", color: "#6366F1" },
  { label: "PRODUCT", sub: "Engineered Reality", color: "#8B5CF6" },
  { label: "GROWTH", sub: "Scale & Ecosystem", color: "#3B66FF" },
];

export default function ProcessHero() {
  const [pulseIdx, setPulseIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPulseIdx((prev) => (prev + 1) % PIPELINE_NODES.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      style={{
        padding: "clamp(8rem, 15vh, 11rem) clamp(1.5rem, 5vw, 5.5rem) clamp(4rem, 8vh, 6rem)",
        maxWidth: "1400px",
        margin: "0 auto",
        boxSizing: "border-box",
      }}
    >
      {/* Category Pill / Label */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.75rem" }}>
        <span
          style={{
            fontSize: "0.62rem",
            fontWeight: 800,
            letterSpacing: "0.22em",
            color: "#3B66FF",
            textTransform: "uppercase",
          }}
        >
          HOW WE BUILD
        </span>
        <span style={{ height: "1px", width: "42px", background: "#3B66FF", opacity: 0.4 }} />
        <span
          style={{
            fontSize: "0.58rem",
            fontWeight: 600,
            letterSpacing: "0.14em",
            color: "#626875",
            textTransform: "uppercase",
          }}
        >
          ENGINEERED METHODOLOGY
        </span>
      </div>

      {/* Main Large Editorial Heading */}
      <h1
        style={{
          fontSize: "clamp(3rem, 7.8vw, 7.2rem)",
          fontWeight: 900,
          lineHeight: 0.95,
          letterSpacing: "-0.04em",
          color: "#111216",
          textTransform: "uppercase",
          margin: "0 0 2.25rem 0",
        }}
      >
        FROM<br />
        IDEA<br />
        TO<br />
        IMPACT.
      </h1>

      {/* Supporting Text */}
      <p
        style={{
          fontSize: "clamp(1.05rem, 1.8vw, 1.35rem)",
          fontWeight: 400,
          lineHeight: 1.6,
          color: "#5F6470",
          maxWidth: "680px",
          margin: "0 0 4.5rem 0",
        }}
      >
        A structured product development process that turns uncertain ideas into clear, tested and scalable digital products.
      </p>

      {/* Animated Miniature Constellation / Pipeline */}
      <div
        style={{
          background: "#FFFFFF",
          border: "1px solid #E3E6EB",
          borderRadius: "4px",
          padding: "clamp(1.5rem, 3.5vw, 2.5rem)",
          boxShadow: "0 2px 20px rgba(17, 18, 22, 0.02)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "1.25rem",
          }}
        >
          <span
            style={{
              fontSize: "0.56rem",
              fontWeight: 700,
              letterSpacing: "0.2em",
              color: "#111216",
              textTransform: "uppercase",
            }}
          >
            THE CONTINUOUS PIPELINE
          </span>
          <span
            style={{
              fontSize: "0.54rem",
              fontWeight: 600,
              letterSpacing: "0.14em",
              color: "#626875",
              textTransform: "uppercase",
            }}
          >
            IDEA → SYSTEM → PRODUCT → GROWTH
          </span>
        </div>

        {/* Pipeline Nodes Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "1.5rem",
            position: "relative",
          }}
        >
          {PIPELINE_NODES.map((node, i) => {
            const isActive = pulseIdx === i;
            return (
              <div
                key={node.label}
                style={{
                  position: "relative",
                  background: isActive ? "#F7F8FA" : "#FFFFFF",
                  border: `1px solid ${isActive ? "#3B66FF" : "#E3E6EB"}`,
                  borderRadius: "2px",
                  padding: "1.25rem 1.4rem",
                  transition: "all 0.35s ease",
                }}
              >
                {/* Node Status Dot */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.75rem" }}>
                  <motion.div
                    animate={{
                      scale: isActive ? [1, 1.3, 1] : 1,
                      opacity: isActive ? 1 : 0.45,
                    }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: node.color,
                      boxShadow: isActive ? `0 0 10px ${node.color}` : "none",
                    }}
                  />
                  <span
                    style={{
                      fontSize: "0.52rem",
                      fontWeight: 700,
                      letterSpacing: "0.16em",
                      color: isActive ? "#111216" : "#626875",
                      textTransform: "uppercase",
                    }}
                  >
                    PHASE 0{i + 1}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: "1.05rem",
                    fontWeight: 800,
                    letterSpacing: "-0.01em",
                    color: "#111216",
                    marginBottom: "0.25rem",
                  }}
                >
                  {node.label}
                </div>
                <div
                  style={{
                    fontSize: "0.72rem",
                    fontWeight: 400,
                    color: "#626875",
                  }}
                >
                  {node.sub}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
