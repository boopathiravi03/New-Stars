import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "../../router";
import { INDUSTRIES_LIST } from "../../data/industriesData";

export default function IndustriesSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeIndustry = INDUSTRIES_LIST[selectedIdx];

  return (
    <section
      id="industries"
      style={{
        background: "#FBF7EF",
        padding: "clamp(6rem, 12vh, 10rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
        borderTop: "1px solid #DECDB0",
      }}
      aria-label="Industries"
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Section Header */}
        <div style={{ marginBottom: "clamp(3.5rem, 7vh, 5.5rem)" }}>
          <p
            style={{
              fontSize: "0.6rem",
              fontWeight: 700,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#BE6C11",
              marginBottom: "1.2rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              margin: "0 0 1.2rem 0",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "20px",
                height: "1px",
                background: "#BE6C11",
              }}
            />
            Industries
          </p>

          <h2
            style={{
              fontSize: "clamp(2.5rem, 6.5vw, 5.5rem)",
              fontWeight: 900,
              letterSpacing: "-0.035em",
              lineHeight: 0.93,
              color: "#1F3123",
              textTransform: "uppercase",
              margin: "0 0 clamp(1rem, 2.5vh, 1.5rem)",
            }}
          >
            BUILT FOR<br />
            REAL-WORLD<br />
            CHALLENGES.
          </h2>

          <p
            style={{
              fontSize: "clamp(0.95rem, 1.35vw, 1.15rem)",
              lineHeight: 1.65,
              color: "#445648",
              maxWidth: "520px",
              margin: 0,
            }}
          >
            Technology becomes more useful when it understands the context it operates in.
          </p>
        </div>

        {/* ── INTERACTIVE INDUSTRY LIST + DYNAMIC VISUAL ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "clamp(2.5rem, 5vw, 5rem)",
            alignItems: "start",
          }}
          className="industries-grid"
        >
          {/* Left: Editorial Industry List */}
          <div
            role="tablist"
            aria-label="Industries list"
            style={{
              display: "flex",
              flexDirection: "column",
              borderTop: "1px solid #DECDB0",
            }}
          >
            {INDUSTRIES_LIST.map((ind, idx) => {
              const isSelected = selectedIdx === idx;

              return (
                <button
                  key={ind.slug}
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIdx(idx)}
                  onMouseEnter={() => setSelectedIdx(idx)}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "clamp(2.5rem, 4vw, 3.5rem) 1fr auto",
                    alignItems: "center",
                    gap: "1rem",
                    padding: "clamp(1.1rem, 2.2vh, 1.45rem) 0",
                    borderBottom: "1px solid #DECDB0",
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                    background: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.2s ease",
                    position: "relative",
                  }}
                >
                  {/* Indicator bar */}
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: "3px",
                      background: isSelected ? "#BE6C11" : "transparent",
                      transition: "background 0.2s ease",
                    }}
                  />

                  {/* Number */}
                  <span
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      letterSpacing: "0.12em",
                      color: isSelected ? "#BE6C11" : "#6B7465",
                      fontVariantNumeric: "tabular-nums",
                      transition: "color 0.2s ease",
                    }}
                  >
                    {ind.number}
                  </span>

                  {/* Name & Tagline */}
                  <div>
                    <span
                      style={{
                        fontSize: "clamp(1.1rem, 2vw, 1.45rem)",
                        fontWeight: 900,
                        letterSpacing: "-0.015em",
                        color: isSelected ? "#1F3123" : "#445648",
                        textTransform: "uppercase",
                        display: "block",
                        transition: "color 0.2s ease",
                      }}
                    >
                      {ind.name}
                    </span>
                    <span
                      style={{
                        fontSize: "0.65rem",
                        color: isSelected ? "#BE6C11" : "#6B7465",
                        display: "block",
                        marginTop: "2px",
                      }}
                    >
                      {ind.tagline}
                    </span>
                  </div>

                  {/* Arrow indicator */}
                  <span
                    style={{
                      color: isSelected ? "#BE6C11" : "transparent",
                      transform: isSelected ? "translateX(4px)" : "translateX(0)",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <ArrowRight size={15} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Dynamic Industry Visual & Workflow Panel */}
          <div
            style={{
              background: "#F6EFE2",
              border: "1px solid #DECDB0",
              borderRadius: "6px",
              padding: "clamp(2rem, 4vw, 3rem)",
              boxShadow: "0 6px 24px rgba(31, 49, 35, 0.03)",
              position: "sticky",
              top: "120px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "1rem" }}>
              <span style={{ fontSize: "0.6rem", fontWeight: 800, letterSpacing: "0.18em", color: "#BE6C11", textTransform: "uppercase" }}>
                Sector {activeIndustry.number} · {activeIndustry.name}
              </span>
              <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.1em", color: "#6B7465", textTransform: "uppercase" }}>
                Domain Telemetry
              </span>
            </div>

            <h3
              style={{
                fontSize: "clamp(1.4rem, 2.5vw, 2.1rem)",
                fontWeight: 900,
                letterSpacing: "-0.025em",
                color: "#1F3123",
                textTransform: "uppercase",
                margin: "0 0 0.75rem",
              }}
            >
              {activeIndustry.tagline}
            </h3>

            {/* Living System Procedural SVG Workflow Diagram */}
            <div
              style={{
                background: "#FBF7EF",
                border: "1px solid #DECDB0",
                borderRadius: "4px",
                padding: "1.5rem",
                margin: "1.5rem 0",
                boxShadow: "0 2px 10px rgba(31, 49, 35, 0.02)",
              }}
            >
              <span
                style={{
                  fontSize: "0.58rem",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#6B7465",
                  textTransform: "uppercase",
                  display: "block",
                  marginBottom: "1rem",
                }}
              >
                Sector Workflow Architecture
              </span>

              {/* Dynamic Connected Node Flow */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "0.6rem",
                }}
              >
                {activeIndustry.flow.map((node, i) => (
                  <div key={node} style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <div
                      style={{
                        padding: "6px 10px",
                        background: i === activeIndustry.flow.length - 1 ? "rgba(190, 108, 17, 0.08)" : "#F6EFE2",
                        border: i === activeIndustry.flow.length - 1 ? "1px solid #BE6C11" : "1px solid #DECDB0",
                        borderRadius: "3px",
                        fontSize: "0.65rem",
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        color: i === activeIndustry.flow.length - 1 ? "#BE6C11" : "#1F3123",
                        textTransform: "uppercase",
                      }}
                    >
                      {node}
                    </div>
                    {i < activeIndustry.flow.length - 1 && (
                      <span style={{ color: "#BE6C11", fontSize: "0.85rem", fontWeight: 700 }}>
                        →
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Opportunities */}
            <div style={{ marginBottom: "1.5rem" }}>
              <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", color: "#6B7465", textTransform: "uppercase", display: "block", marginBottom: "0.6rem" }}>
                Target Digital Solutions
              </span>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                {activeIndustry.solutions.map((sol) => (
                  <li key={sol} style={{ fontSize: "0.82rem", color: "#445648", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#BE6C11" }} />
                    <span>{sol}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Related Project Concept Badge (if applicable) */}
            {activeIndustry.relatedProjectSlug && (
              <div
                style={{
                  background: "#FBF7EF",
                  border: "1px solid #DECDB0",
                  borderRadius: "4px",
                  padding: "0.85rem 1.15rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "1.5rem",
                }}
              >
                <div>
                  <span style={{ fontSize: "0.55rem", fontWeight: 700, letterSpacing: "0.14em", color: "#059669", textTransform: "uppercase", display: "block" }}>
                    {activeIndustry.relatedLabel}
                  </span>
                  <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#1F3123", textTransform: "uppercase" }}>
                    {activeIndustry.relatedProjectName}
                  </span>
                </div>
                <Link
                  to={activeIndustry.relatedProjectSlug}
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 800,
                    color: "#BE6C11",
                    textTransform: "uppercase",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "3px",
                  }}
                >
                  <span>VIEW</span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            )}

            {/* Link to Dedicated Industry Detail Page */}
            <div>
              <Link
                to={`/industries/${activeIndustry.slug}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.68rem",
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#1F3123",
                  borderBottom: "1.5px solid #1F3123",
                  paddingBottom: "3px",
                  textDecoration: "none",
                  transition: "color 0.2s ease, border-color 0.2s ease",
                }}
                className="ind-link"
              >
                <span>EXPLORE {activeIndustry.name} PLATFORM ARCHITECTURE</span>
                <ArrowRight size={14} strokeWidth={2.4} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 960px) {
          .industries-grid {
            grid-template-columns: minmax(0, 0.46fr) minmax(0, 0.54fr) !important;
          }
        }
        .ind-link:hover {
          color: #BE6C11 !important;
          border-color: #BE6C11 !important;
        }
      `}</style>
    </section>
  );
}
