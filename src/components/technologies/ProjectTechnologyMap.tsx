import { PROJECT_TECH_MAPS } from "../../data/technologies";
import { Link } from "../../router";

export default function ProjectTechnologyMap() {
  return (
    <section
      style={{
        padding: "clamp(5rem, 10vh, 8.5rem) clamp(1.5rem, 5vw, 5.5rem)",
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
            SYSTEMS IN ACTION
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
            PORTFOLIO IMPLEMENTATIONS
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
          TECHNOLOGY<br />
          IN CONTEXT.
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
          Explore how our core technology stack is composed into cohesive digital product prototypes and architectural concepts.
        </p>
      </div>

      {/* 3 Project Concept Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "clamp(1.5rem, 3vw, 2.5rem)",
        }}
      >
        {PROJECT_TECH_MAPS.map((proj) => (
          <div
            key={proj.number}
            style={{
              background: "#FFFFFF",
              border: "1px solid #E2E5EA",
              borderRadius: "4px",
              padding: "clamp(1.75rem, 3vw, 2.25rem)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 2px 16px rgba(17, 18, 22, 0.02)",
              transition: "border-color 0.25s ease, box-shadow 0.25s ease",
            }}
            className="project-tech-card"
          >
            <div>
              {/* Card Top Pill */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
                <span
                  style={{
                    fontSize: "0.54rem",
                    fontWeight: 800,
                    letterSpacing: "0.18em",
                    color: "#3B66FF",
                    textTransform: "uppercase",
                  }}
                >
                  {proj.label}
                </span>
                <span
                  style={{
                    fontSize: "0.58rem",
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    color: "#626875",
                  }}
                >
                  {proj.number}
                </span>
              </div>

              {/* Title & Category */}
              <h3
                style={{
                  fontSize: "1.55rem",
                  fontWeight: 900,
                  letterSpacing: "-0.02em",
                  color: "#111216",
                  textTransform: "uppercase",
                  margin: "0 0 0.35rem 0",
                }}
              >
                {proj.title}
              </h3>

              <div
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  color: "#626875",
                  textTransform: "uppercase",
                  marginBottom: "1.25rem",
                }}
              >
                {proj.category}
              </div>

              {/* Description */}
              <p
                style={{
                  fontSize: "0.85rem",
                  lineHeight: 1.6,
                  color: "#5F6470",
                  margin: "0 0 1.75rem 0",
                }}
              >
                {proj.description}
              </p>
            </div>

            <div>
              {/* Tech Tags */}
              <div style={{ marginBottom: "1.5rem" }}>
                <div style={{ fontSize: "0.52rem", fontWeight: 800, letterSpacing: "0.16em", color: "#111216", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                  INTEGRATED STACK:
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                  {proj.techTags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontSize: "0.58rem",
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        color: "#3B66FF",
                        background: "rgba(59, 102, 255, 0.08)",
                        border: "1px solid rgba(59, 102, 255, 0.2)",
                        padding: "0.25rem 0.6rem",
                        borderRadius: "2px",
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Link to Case Study */}
              <Link
                to={proj.slug}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontSize: "0.62rem",
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  color: "#111216",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  borderBottom: "1px solid #111216",
                  paddingBottom: "2px",
                  transition: "color 0.2s ease, border-color 0.2s ease",
                }}
                onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => {
                  e.currentTarget.style.color = "#3B66FF";
                  e.currentTarget.style.borderColor = "#3B66FF";
                }}
                onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => {
                  e.currentTarget.style.color = "#111216";
                  e.currentTarget.style.borderColor = "#111216";
                }}
              >
                <span>EXPLORE ARCHITECTURE</span>
                <span>→</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
