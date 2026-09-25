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
        background: "#F8F9FB",
        border: "1px solid #E5E7EB",
        borderRadius: "4px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
        <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#3B66FF" }} />
        <span
          style={{
            fontSize: "0.58rem",
            fontWeight: 800,
            letterSpacing: "0.18em",
            color: "#111216",
            textTransform: "uppercase",
          }}
        >
          STAGE 0{activeStageIndex + 1} OF 0{totalStages}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <div style={{ width: "80px", height: "3px", background: "#E5E7EB", borderRadius: "2px", overflow: "hidden" }}>
          <div
            style={{
              height: "100%",
              width: `${Math.round(progress * 100)}%`,
              background: "linear-gradient(90deg, #3B66FF, #8B5CF6)",
              transition: "width 0.2s ease",
            }}
          />
        </div>
        <span style={{ fontSize: "0.55rem", fontWeight: 700, color: "#646A76" }}>
          {Math.round(progress * 100)}%
        </span>
      </div>
    </div>
  );
}
