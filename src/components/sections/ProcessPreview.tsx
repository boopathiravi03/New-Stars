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
        background: "#F8F9FB",
        borderTop: "1px solid #E5E7EB",
        borderBottom: "1px solid #E5E7EB",
        padding: "clamp(5rem, 10vh, 7.5rem) clamp(1.5rem, 5vw, 5.5rem)",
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
                color: "#3B66FF",
                textTransform: "uppercase",
              }}
            >
              HOW WE BUILD
            </span>
            <span style={{ height: "1px", width: "40px", background: "#3B66FF", opacity: 0.4 }} />
            <span
              style={{
                fontSize: "0.58rem",
                fontWeight: 600,
                letterSpacing: "0.14em",
                color: "#646A76",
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
              color: "#111216",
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
              color: "#646A76",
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
            background: "#FFFFFF",
            border: "1px solid #E5E7EB",
            borderRadius: "4px",
            padding: "clamp(1.25rem, 2.5vw, 2rem)",
            marginBottom: "2.5rem",
            boxShadow: "0 2px 14px rgba(17, 18, 22, 0.02)",
          }}
        >
          {PROCESS_STEPS.map((step, idx) => (
            <div key={step} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.58rem", fontWeight: 800, color: "#3B66FF" }}>
                  0{idx + 1}
                </span>
                <span
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: "#111216",
                    textTransform: "uppercase",
                  }}
                >
                  {step}
                </span>
              </div>
              {idx < PROCESS_STEPS.length - 1 && (
                <span style={{ color: "#3B66FF", fontSize: "0.9rem", fontWeight: 600 }}>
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
