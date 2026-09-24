import { useState } from "react";
import { PROCESS_STEPS } from "../../data/processData";

interface ProcessNavigationProps {
  activeStep: number;
  onSelectStep: (index: number) => void;
}

export default function ProcessNavigation({ activeStep, onSelectStep }: ProcessNavigationProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <aside
      aria-label="Process Navigation"
      style={{
        position: "sticky",
        top: "120px",
        display: "flex",
        flexDirection: "column",
        gap: "1.75rem",
        paddingRight: "2rem",
      }}
    >
      {/* Section Sub-heading */}
      <div>
        <span
          style={{
            fontSize: "0.55rem",
            fontWeight: 800,
            letterSpacing: "0.22em",
            color: "#3B66FF",
            textTransform: "uppercase",
            display: "block",
            marginBottom: "0.4rem",
          }}
        >
          PHASES & MILESTONES
        </span>
        <h3
          style={{
            fontSize: "1.1rem",
            fontWeight: 800,
            letterSpacing: "-0.01em",
            color: "#111216",
            margin: 0,
            textTransform: "uppercase",
          }}
        >
          THE 7 STAGES
        </h3>
      </div>

      {/* Navigation List with vertical progress track */}
      <div style={{ position: "relative", paddingLeft: "1.75rem" }}>
        {/* Continuous vertical track background */}
        <div
          style={{
            position: "absolute",
            left: "6px",
            top: "8px",
            bottom: "8px",
            width: "2px",
            background: "#E3E6EB",
          }}
        />

        {/* Animated fill track based on activeStep */}
        <div
          style={{
            position: "absolute",
            left: "6px",
            top: "8px",
            width: "2px",
            height: `${(activeStep / (PROCESS_STEPS.length - 1)) * 100}%`,
            background: "linear-gradient(to bottom, #3B66FF, #8B5CF6)",
            transition: "height 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />

        {/* Nav Items */}
        <nav aria-label="Process Steps" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {PROCESS_STEPS.map((step, idx) => {
            const isActive = activeStep === idx;
            const isHovered = hoveredIdx === idx;
            const isPassed = activeStep >= idx;

            return (
              <div
                key={step.slug}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelectStep(idx)}
                style={{
                  position: "relative",
                  cursor: "pointer",
                  userSelect: "none",
                  transition: "transform 0.25s ease",
                  transform: isHovered ? "translateX(4px)" : "none",
                }}
              >
                {/* Node Point on the vertical track */}
                <div
                  style={{
                    position: "absolute",
                    left: "-1.75rem",
                    top: "3px",
                    width: "14px",
                    height: "14px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#FFFFFF",
                    border: `2px solid ${isActive ? "#3B66FF" : isPassed ? "#8B5CF6" : "#E3E6EB"}`,
                    boxShadow: isActive ? "0 0 10px rgba(59, 102, 255, 0.5)" : "none",
                    transition: "all 0.3s ease",
                  }}
                >
                  {isActive && (
                    <div
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: "#3B66FF",
                      }}
                    />
                  )}
                </div>

                {/* Step Item Text */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <span
                      style={{
                        fontSize: "0.6rem",
                        fontWeight: 700,
                        letterSpacing: "0.14em",
                        color: isActive ? "#3B66FF" : "#626875",
                      }}
                    >
                      {step.number}
                    </span>
                    <span
                      style={{
                        fontSize: "0.82rem",
                        fontWeight: isActive ? 800 : 600,
                        letterSpacing: "0.12em",
                        color: isActive ? "#111216" : "#626875",
                        textTransform: "uppercase",
                        transition: "color 0.2s ease",
                      }}
                    >
                      {step.slug}
                    </span>
                  </div>

                  {/* Microinteraction on Hover or Active: short action + small arrow */}
                  <div
                    style={{
                      overflow: "hidden",
                      maxHeight: isHovered || isActive ? "24px" : "0px",
                      opacity: isHovered || isActive ? 1 : 0,
                      transition: "all 0.3s ease",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      fontSize: "0.64rem",
                      fontWeight: 500,
                      color: isActive ? "#3B66FF" : "#111216",
                    }}
                  >
                    <span>{step.shortAction}</span>
                    <span style={{ fontSize: "0.75rem", transform: "translateY(-0.5px)" }}>→</span>
                  </div>
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Auxiliary Note */}
      <div
        style={{
          marginTop: "1rem",
          padding: "1rem",
          background: "#F7F8FA",
          border: "1px solid #E3E6EB",
          borderRadius: "2px",
        }}
      >
        <div style={{ fontSize: "0.52rem", fontWeight: 700, letterSpacing: "0.16em", color: "#626875", textTransform: "uppercase", marginBottom: "0.25rem" }}>
          CONTINUOUS FEEDBACK
        </div>
        <div style={{ fontSize: "0.7rem", lineHeight: 1.5, color: "#111216" }}>
          Scroll or click any phase to inspect architectural deliverables and systems.
        </div>
      </div>
    </aside>
  );
}
