import { PROCESS_STAGES } from "../../data/processData";

interface ProcessNavigationProps {
  activeStageIndex: number;
  onSelectStage: (index: number) => void;
}

export default function ProcessNavigation({ activeStageIndex, onSelectStage }: ProcessNavigationProps) {
  return (
    <nav
      aria-label="Process Stages"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "1.75rem",
        position: "relative",
      }}
    >
      {/* Category Heading */}
      <div>
        <span
          style={{
            fontSize: "0.55rem",
            fontWeight: 800,
            letterSpacing: "0.22em",
            color: "#BE6C11",
            textTransform: "uppercase",
            display: "block",
            marginBottom: "0.4rem",
          }}
        >
          SEVEN STAGES
        </span>
        <h3
          style={{
            fontSize: "1.05rem",
            fontWeight: 900,
            letterSpacing: "-0.01em",
            color: "#1F3123",
            margin: 0,
            textTransform: "uppercase",
          }}
        >
          PRODUCT JOURNEY
        </h3>
      </div>

      {/* Vertical Navigation Track with Progress Line */}
      <div style={{ position: "relative", paddingLeft: "1.6rem" }}>
        {/* Continuous background track line */}
        <div
          style={{
            position: "absolute",
            left: "5px",
            top: "8px",
            bottom: "10px",
            width: "2px",
            background: "#DECDB0",
          }}
        />

        {/* Animated fill track based on activeStageIndex */}
        <div
          style={{
            position: "absolute",
            left: "5px",
            top: "8px",
            width: "2px",
            height: `${(activeStageIndex / (PROCESS_STAGES.length - 1)) * 100}%`,
            background: "linear-gradient(to bottom, #BE6C11, #9E7B4F)",
            transition: "height 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />

        {/* Nav Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {PROCESS_STAGES.map((stage, idx) => {
            const isActive = activeStageIndex === idx;
            const isPassed = activeStageIndex >= idx;

            return (
              <button
                key={stage.slug}
                onClick={() => onSelectStage(idx)}
                style={{
                  position: "relative",
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  textAlign: "left",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  outline: "none",
                }}
              >
                {/* Node marker on vertical line */}
                <div
                  style={{
                    position: "absolute",
                    left: "-1.6rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "12px",
                    height: "12px",
                    borderRadius: "50%",
                    background: "#FBF7EF",
                    border: `2px solid ${isActive ? "#BE6C11" : isPassed ? "#9E7B4F" : "#DECDB0"}`,
                    boxShadow: isActive ? "0 0 10px rgba(190, 108, 17, 0.5)" : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.3s ease",
                  }}
                >
                  {isActive && (
                    <div
                      style={{
                        width: "4px",
                        height: "4px",
                        borderRadius: "50%",
                        background: "#BE6C11",
                      }}
                    />
                  )}
                </div>

                {/* Stage Text */}
                <span
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    color: isActive ? "#BE6C11" : "#4A5B4D",
                    transition: "color 0.2s ease",
                  }}
                >
                  {stage.number}
                </span>

                <span
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: isActive ? 800 : 600,
                    letterSpacing: "0.1em",
                    color: isActive ? "#1F3123" : "#4A5B4D",
                    textTransform: "uppercase",
                    transition: "color 0.2s ease",
                  }}
                >
                  {stage.slug}
                </span>

                {/* Blue accent line on active */}
                {isActive && (
                  <span
                    style={{
                      width: "16px",
                      height: "2px",
                      background: "#BE6C11",
                      borderRadius: "1px",
                      marginLeft: "0.3rem",
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
