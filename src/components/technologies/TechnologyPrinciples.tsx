import { TECH_PRINCIPLES } from "../../data/technologies";

export default function TechnologyPrinciples() {
  return (
    <section
      style={{
        background: "#F6EFE2",
        borderTop: "1px solid #E2E5EA",
        borderBottom: "1px solid #E2E5EA",
        padding: "clamp(5rem, 10vh, 8.5rem) clamp(1.5rem, 5vw, 5.5rem)",
      }}
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto", boxSizing: "border-box" }}>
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
              ENGINEERING PHILOSOPHY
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
              VALUE OVER NOISE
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
              margin: 0,
            }}
          >
            TECHNOLOGY SHOULD<br />
            SERVE THE PRODUCT.
          </h2>
        </div>

        {/* 4 Clean Editorial Principles */}
        <div style={{ borderTop: "1px solid #E2E5EA" }}>
          {TECH_PRINCIPLES.map((principle) => (
            <div
              key={principle.number}
              style={{
                display: "grid",
                gridTemplateColumns: "clamp(60px, 10vw, 120px) clamp(220px, 30vw, 360px) 1fr",
                gap: "clamp(1.5rem, 3vw, 3rem)",
                alignItems: "baseline",
                padding: "clamp(1.75rem, 3vh, 2.5rem) 0",
                borderBottom: "1px solid #E2E5EA",
              }}
              className="tech-principle-row"
            >
              <span
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  color: "#BE6C11",
                }}
              >
                {principle.number}
              </span>

              <h3
                style={{
                  fontSize: "clamp(1.15rem, 1.8vw, 1.45rem)",
                  fontWeight: 800,
                  letterSpacing: "-0.01em",
                  color: "#1F3123",
                  textTransform: "uppercase",
                  margin: 0,
                }}
              >
                {principle.title}
              </h3>

              <p
                style={{
                  fontSize: "clamp(0.92rem, 1.2vw, 1.02rem)",
                  lineHeight: 1.6,
                  color: "#445648",
                  margin: 0,
                  maxWidth: "600px",
                }}
              >
                {principle.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .tech-principle-row {
            grid-template-columns: 1fr !important;
            gap: 0.6rem !important;
          }
        }
      `}</style>
    </section>
  );
}
