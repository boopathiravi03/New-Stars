import { motion, AnimatePresence } from "motion/react";
import { type ProcessStageItem } from "../../data/processData";

interface ProcessStageProps {
  stage: ProcessStageItem;
}

export default function ProcessStage({ stage }: ProcessStageProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={stage.slug}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3 }}
        >
          {/* Label Pill */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1rem" }}>
            <span
              style={{
                fontSize: "0.62rem",
                fontWeight: 800,
                letterSpacing: "0.22em",
                color: "#3B66FF",
                textTransform: "uppercase",
              }}
            >
              {stage.label}
            </span>
            <span style={{ height: "1px", width: "32px", background: "#3B66FF", opacity: 0.4 }} />
            <span
              style={{
                fontSize: "0.55rem",
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#646A76",
                textTransform: "uppercase",
              }}
            >
              {stage.visualLabel}
            </span>
          </div>

          {/* Large Editorial Heading */}
          <h2
            style={{
              fontSize: "clamp(2.1rem, 3.8vw, 3.2rem)",
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: "#111216",
              textTransform: "uppercase",
              margin: "0 0 1.25rem 0",
              whiteSpace: "pre-line",
            }}
          >
            {stage.heading}
          </h2>

          {/* Description */}
          <p
            style={{
              fontSize: "clamp(0.95rem, 1.3vw, 1.08rem)",
              lineHeight: 1.6,
              color: "#646A76",
              maxWidth: "540px",
              margin: "0 0 1.75rem 0",
            }}
          >
            {stage.description}
          </p>

          {/* Focus Pillars */}
          <div style={{ marginBottom: "2rem" }}>
            <div
              style={{
                fontSize: "0.54rem",
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#111216",
                textTransform: "uppercase",
                marginBottom: "0.6rem",
              }}
            >
              STAGE FOCUS:
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
              {stage.focus.map((item) => (
                <span
                  key={item}
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "#111216",
                    background: "#F8F9FB",
                    border: "1px solid #E5E7EB",
                    padding: "0.35rem 0.75rem",
                    borderRadius: "2px",
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* WHAT YOU GET: Deliverables Area */}
          <div
            style={{
              background: "#F8F9FB",
              border: "1px solid #E5E7EB",
              borderRadius: "4px",
              padding: "1.25rem 1.5rem",
            }}
          >
            <div
              style={{
                fontSize: "0.54rem",
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#3B66FF",
                textTransform: "uppercase",
                marginBottom: "0.75rem",
              }}
            >
              WHAT YOU GET:
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.6rem 1.25rem",
              }}
            >
              {stage.deliverables.map((item) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    color: "#111216",
                  }}
                >
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      color: "#3B66FF",
                      fontWeight: 800,
                      fontSize: "0.85rem",
                      lineHeight: 1,
                    }}
                  >
                    ✓
                  </motion.span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
