import { PROCESS_PRINCIPLES } from "../../data/processData";

export default function ProcessPrinciples() {
  return (
    <section
      style={{
        padding: "clamp(5rem, 10vh, 8rem) clamp(1.5rem, 5vw, 5.5rem)",
        maxWidth: "1400px",
        margin: "0 auto",
        boxSizing: "border-box",
      }}
    >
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
            HOW WE WORK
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
            OPERATIONAL RIGOR
          </span>
        </div>

        <h2
          style={{
            fontSize: "clamp(2.5rem, 5.5vw, 4.8rem)",
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: "-0.03em",
            color: "#111216",
            textTransform: "uppercase",
            margin: 0,
          }}
        >
          CLEAR PROCESS.<br />
          NO MYSTERY.
        </h2>
      </div>

      {/* Editorial List (No generic icon cards) */}
      <div style={{ borderTop: "1px solid #E3E6EB" }}>
        {PROCESS_PRINCIPLES.map((principle) => (
          <div
            key={principle.number}
            style={{
              display: "grid",
              gridTemplateColumns: "clamp(70px, 12vw, 140px) clamp(220px, 32vw, 380px) 1fr",
              gap: "clamp(1.5rem, 3vw, 3rem)",
              alignItems: "baseline",
              padding: "clamp(1.75rem, 3vh, 2.5rem) 0",
              borderBottom: "1px solid #E3E6EB",
              transition: "background 0.2s ease",
            }}
            className="principle-row"
          >
            {/* Number */}
            <span
              style={{
                fontSize: "0.85rem",
                fontWeight: 800,
                letterSpacing: "0.16em",
                color: "#3B66FF",
              }}
            >
              {principle.number}
            </span>

            {/* Title */}
            <h3
              style={{
                fontSize: "clamp(1.2rem, 2vw, 1.6rem)",
                fontWeight: 800,
                letterSpacing: "-0.01em",
                color: "#111216",
                textTransform: "uppercase",
                margin: 0,
              }}
            >
              {principle.title}
            </h3>

            {/* Description */}
            <p
              style={{
                fontSize: "clamp(0.92rem, 1.2vw, 1.05rem)",
                lineHeight: 1.6,
                color: "#5F6470",
                margin: 0,
                maxWidth: "600px",
              }}
            >
              {principle.description}
            </p>
          </div>
        ))}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .principle-row {
            grid-template-columns: 1fr !important;
            gap: 0.6rem !important;
          }
        }
      `}</style>
    </section>
  );
}
