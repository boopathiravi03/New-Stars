import { useRouter } from "../../router";
import MagneticButton from "../ui/MagneticButton";

const PROCESS_STEPS = [
  "DISCOVER",
  "DEFINE",
  "DESIGN",
  "BUILD",
  "LAUNCH",
  "SCALE",
];

export default function ProcessPreview() {
  const { navigate } = useRouter();

  return (
    <section
      id="process"
      style={{
        background: "#F3EAD8",
        borderTop: "1px solid #DECDB0",
        borderBottom: "1px solid #DECDB0",
        padding: "clamp(3.75rem, 7.5vh, 5.25rem) clamp(1.5rem, 5vw, 5.5rem)",
      }}
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto", boxSizing: "border-box" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            marginBottom: "3rem",
          }}
        >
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
              HOW WE BUILD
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
              PRODUCT DEVELOPMENT JOURNEY
            </span>
          </div>

          <h2
            style={{
              fontSize: "clamp(2.4rem, 5vw, 4.2rem)",
              fontWeight: 900,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: "#1F3123",
              textTransform: "uppercase",
              margin: "0 0 1rem 0",
            }}
          >
            FROM IDEA<br />
            TO IMPACT.
          </h2>

          <p
            style={{
              fontSize: "0.95rem",
              lineHeight: 1.6,
              color: "#4A5B4D",
              maxWidth: "580px",
              margin: 0,
            }}
          >
            A structured product development process designed to turn ambitious ideas into useful, scalable technology.
          </p>
        </div>

        {/* Pipeline Sequence */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.75rem 1.25rem",
            background: "#FBF7EF",
            border: "1px solid #DECDB0",
            borderRadius: "4px",
            padding: "clamp(1.25rem, 2.5vw, 2rem)",
            marginBottom: "2.5rem",
            boxShadow: "0 2px 14px rgba(31, 49, 35, 0.02)",
          }}
        >
          {PROCESS_STEPS.map((step, idx) => (
            <div key={step} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.58rem", fontWeight: 800, color: "#BE6C11" }}>
                  0{idx + 1}
                </span>
                <span
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: "#1F3123",
                    textTransform: "uppercase",
                  }}
                >
                  {step}
                </span>
              </div>
              {idx < PROCESS_STEPS.length - 1 && (
                <span style={{ color: "#BE6C11", fontSize: "0.9rem", fontWeight: 600 }}>
                  →
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Action Button */}
        <div>
          <MagneticButton
            primary
            onClick={() => {
              navigate("/process");
            }}
            icon={<span>→</span>}
          >
            EXPLORE OUR PROCESS
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
