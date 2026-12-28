interface ProcessProgressProps {
  progress: number; // 0 to 1
  activeStageIndex: number;
  totalStages: number;
}

export default function ProcessProgress({
  progress,
  activeStageIndex,
  totalStages,
}: ProcessProgressProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0.75rem 1rem",
        background: "#F3EAD8",
        border: "1px solid #DECDB0",
        borderRadius: "4px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
        <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#BE6C11" }} />
        <span
          style={{
            fontSize: "0.58rem",
            fontWeight: 800,
            letterSpacing: "0.18em",
            color: "#1F3123",
            textTransform: "uppercase",
          }}
        >
          STAGE 0{activeStageIndex + 1} OF 0{totalStages}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <div style={{ width: "80px", height: "3px", background: "#DECDB0", borderRadius: "2px", overflow: "hidden" }}>
          <div
            style={{
              height: "100%",
              width: `${Math.round(progress * 100)}%`,
              background: "linear-gradient(90deg, #BE6C11, #9E7B4F)",
              transition: "width 0.2s ease",
            }}
          />
        </div>
        <span style={{ fontSize: "0.55rem", fontWeight: 700, color: "#4A5B4D" }}>
          {Math.round(progress * 100)}%
        </span>
      </div>
    </div>
  );
}
