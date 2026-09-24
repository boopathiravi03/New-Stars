import { TECHNOLOGY_MATRIX } from "../../data/technologies";

export default function TechnologyMatrix() {
  return (
    <section
      style={{
        background: "#F7F8FA",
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
                color: "#3B66FF",
                textTransform: "uppercase",
              }}
            >
              EXAMPLES OF OUR TECHNOLOGY TOOLKIT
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
              PRAGMATIC ARCHITECTURE
            </span>
          </div>

          <h2
            style={{
              fontSize: "clamp(2.4rem, 5.2vw, 4.4rem)",
              fontWeight: 900,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: "#111216",
              textTransform: "uppercase",
              margin: "0 0 1.25rem 0",
            }}
          >
            THE RIGHT TOOL<br />
            FOR THE RIGHT JOB.
          </h2>

          <p
            style={{
              fontSize: "0.95rem",
              lineHeight: 1.6,
              color: "#5F6470",
              maxWidth: "600px",
              margin: 0,
            }}
          >
            We tailor the stack specifically to each product&apos;s stage and constraints. Not every project uses every tool; we deploy what creates the cleanest, most scalable result.
          </p>
        </div>

        {/* Clean Matrix Table */}
        <div
          style={{
            background: "#FFFFFF",
            border: "1px solid #E2E5EA",
            borderRadius: "4px",
            overflow: "hidden",
            boxShadow: "0 2px 16px rgba(17, 18, 22, 0.02)",
          }}
        >
          {/* Header Row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "clamp(120px, 18vw, 220px) 1fr 1fr 1fr",
              padding: "1.25rem clamp(1.25rem, 2.5vw, 2rem)",
              borderBottom: "2px solid #111216",
              background: "#FFFFFF",
              fontSize: "0.62rem",
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: "#111216",
              textTransform: "uppercase",
            }}
            className="matrix-grid-row"
          >
            <span>DOMAIN</span>
            <span>BUILD</span>
            <span>SCALE</span>
            <span>INTELLIGENCE</span>
          </div>

          {/* Body Rows */}
          {TECHNOLOGY_MATRIX.map((row, idx) => (
            <div
              key={row.domain}
              style={{
                display: "grid",
                gridTemplateColumns: "clamp(120px, 18vw, 220px) 1fr 1fr 1fr",
                padding: "1.35rem clamp(1.25rem, 2.5vw, 2rem)",
                borderBottom: idx < TECHNOLOGY_MATRIX.length - 1 ? "1px solid #E2E5EA" : "none",
                background: idx % 2 === 1 ? "rgba(247, 248, 250, 0.5)" : "#FFFFFF",
                alignItems: "center",
                fontSize: "0.85rem",
                color: "#111216",
                transition: "background 0.2s ease",
              }}
              className="matrix-grid-row"
            >
              {/* Domain Label */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#3B66FF" }} />
                <span style={{ fontWeight: 800, letterSpacing: "0.08em" }}>{row.domain}</span>
              </div>

              {/* Build */}
              <div style={{ fontWeight: 600, color: "#111216" }}>
                <span style={{ background: "#F7F8FA", border: "1px solid #E2E5EA", padding: "0.3rem 0.65rem", borderRadius: "2px", fontSize: "0.78rem" }}>
                  {row.build}
                </span>
              </div>

              {/* Scale */}
              <div style={{ fontWeight: 600, color: "#111216" }}>
                <span style={{ background: "#F7F8FA", border: "1px solid #E2E5EA", padding: "0.3rem 0.65rem", borderRadius: "2px", fontSize: "0.78rem" }}>
                  {row.scale}
                </span>
              </div>

              {/* Intelligence */}
              <div style={{ fontWeight: 600, color: "#3B66FF" }}>
                <span style={{ background: "rgba(59, 102, 255, 0.08)", border: "1px solid rgba(59, 102, 255, 0.25)", padding: "0.3rem 0.65rem", borderRadius: "2px", fontSize: "0.78rem" }}>
                  {row.intelligence}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .matrix-grid-row {
            grid-template-columns: 80px 1fr 1fr 1fr !important;
            gap: 0.5rem !important;
            font-size: 0.72rem !important;
            padding: 1rem !important;
          }
        }
      `}</style>
    </section>
  );
}
