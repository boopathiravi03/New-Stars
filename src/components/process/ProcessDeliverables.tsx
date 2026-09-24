import { useState } from "react";
import { motion } from "motion/react";
import { PROCESS_STEPS } from "../../data/processData";

export default function ProcessDeliverables() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <section
      style={{
        background: "#F7F8FA",
        borderTop: "1px solid #E3E6EB",
        borderBottom: "1px solid #E3E6EB",
        padding: "clamp(5rem, 10vh, 8.5rem) clamp(1.5rem, 5vw, 5.5rem)",
      }}
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto", boxSizing: "border-box" }}>
        {/* Editorial Transition Header */}
        <div style={{ marginBottom: "clamp(3rem, 6vh, 5rem)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
            <span
              style={{
                fontSize: "0.62rem",
                fontWeight: 800,
                letterSpacing: "0.22em",
                color: "#3B66FF",
                textTransform: "uppercase",
              }}
            >
              CONCRETE OUTPUTS
            </span>
            <span style={{ height: "1px", width: "40px", background: "#3B66FF", opacity: 0.4 }} />
            <span
              style={{
                fontSize: "0.58rem",
                fontWeight: 600,
                letterSpacing: "0.14em",
                color: "#626875",
                textTransform: "uppercase",
              }}
            >
              VALUE AT EVERY STEP
            </span>
          </div>

          <h2
            style={{
              fontSize: "clamp(2.4rem, 5vw, 4.4rem)",
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: "#111216",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            EVERY PHASE<br />
            CREATES SOMETHING<br />
            TANGIBLE.
          </h2>
        </div>

        {/* Deliverables Flow Grid / Rows */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          {PROCESS_STEPS.map((step, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={step.slug}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "clamp(70px, 8vw, 100px) clamp(160px, 20vw, 240px) 60px 1fr",
                  alignItems: "center",
                  gap: "1.5rem",
                  background: isHovered ? "#FFFFFF" : "rgba(255, 255, 255, 0.65)",
                  border: `1px solid ${isHovered ? "#3B66FF" : "#E3E6EB"}`,
                  borderRadius: "3px",
                  padding: "1.25rem clamp(1.25rem, 2.5vw, 2rem)",
                  transition: "all 0.25s ease",
                  boxShadow: isHovered ? "0 4px 20px rgba(59, 102, 255, 0.08)" : "none",
                }}
                className="deliverable-row"
              >
                {/* Number */}
                <span
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    letterSpacing: "0.16em",
                    color: isHovered ? "#3B66FF" : "#626875",
                  }}
                >
                  {step.number}
                </span>

                {/* Phase Name */}
                <span
                  style={{
                    fontSize: "clamp(0.95rem, 1.4vw, 1.25rem)",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    color: "#111216",
                    textTransform: "uppercase",
                  }}
                >
                  {step.slug}
                </span>

                {/* Animated Flow Arrow */}
                <div style={{ display: "flex", alignItems: "center" }}>
                  <motion.span
                    animate={{ x: isHovered ? [0, 6, 0] : 0 }}
                    transition={{ duration: 0.8, repeat: isHovered ? Infinity : 0 }}
                    style={{
                      fontSize: "1.2rem",
                      color: isHovered ? "#3B66FF" : "#626875",
                      display: "inline-block",
                    }}
                  >
                    →
                  </motion.span>
                </div>

                {/* Tangible Output */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span
                    style={{
                      fontSize: "clamp(1.05rem, 1.6vw, 1.35rem)",
                      fontWeight: 800,
                      letterSpacing: "-0.01em",
                      color: isHovered ? "#3B66FF" : "#111216",
                      transition: "color 0.2s ease",
                    }}
                  >
                    {step.tangibleOutput}
                  </span>

                  {/* Micro pill */}
                  <span
                    style={{
                      fontSize: "0.52rem",
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      color: "#626875",
                      textTransform: "uppercase",
                      display: "none", // visible on wider desktops
                    }}
                    className="deliverable-pill"
                  >
                    {step.deliverables.length} MILESTONES VERIFIED
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (min-width: 900px) {
          .deliverable-pill {
            display: inline-block !important;
          }
        }
        @media (max-width: 640px) {
          .deliverable-row {
            grid-template-columns: 50px 1fr !important;
            gap: 0.4rem !important;
          }
        }
      `}</style>
    </section>
  );
}
