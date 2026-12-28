import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "../../router";
import { SOLUTIONS_LIST } from "../../data/solutionsData";

export default function SolutionsSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeSolution = SOLUTIONS_LIST[selectedIdx];

  return (
    <section
      id="solutions"
      style={{
        background: "#FBF7EF",
        padding: "clamp(6rem, 12vh, 10rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
        borderTop: "1px solid #DECDB0",
      }}
      aria-label="Who We Build For - Solutions"
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Section Editorial Intro */}
        <div style={{ marginBottom: "clamp(4rem, 8vh, 6rem)" }}>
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
            Who We Build For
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
            TECHNOLOGY<br />
            THAT FITS<br />
            THE BUSINESS.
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
            From early-stage startups to growing organizations, we design and build technology around real business needs.
          </p>
        </div>

        {/* ── INTERACTIVE SOLUTION SELECTOR ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "clamp(2.5rem, 5vw, 5rem)",
            alignItems: "start",
          }}
          className="solutions-grid"
        >
          {/* Left: Vertical Category Selector (Buttons) */}
          <div
            role="tablist"
            aria-label="Solution categories"
            style={{
              display: "flex",
              flexDirection: "column",
              borderTop: "1px solid #DECDB0",
            }}
          >
            {SOLUTIONS_LIST.map((sol, idx) => {
              const isSelected = selectedIdx === idx;

              return (
                <button
                  key={sol.slug}
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIdx(idx)}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "clamp(3rem, 5vw, 4.5rem) 1fr auto",
                    alignItems: "center",
                    gap: "1.5rem",
                    padding: "clamp(1.75rem, 3.5vh, 2.25rem) 0",
                    borderBottom: "1px solid #DECDB0",
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                    background: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.25s ease",
                    position: "relative",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.paddingLeft = "8px";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.paddingLeft = "0px";
                    }
                  }}
                >
                  {/* Active Indicator Bar on Left */}
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: "3px",
                      background: isSelected ? "#BE6C11" : "transparent",
                      transition: "background 0.25s ease",
                    }}
                  />

                  {/* 01 Number */}
                  <span
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      color: isSelected ? "#BE6C11" : "#6B7465",
                      fontVariantNumeric: "tabular-nums",
                      transition: "color 0.25s ease",
                    }}
                  >
                    {sol.number}
                  </span>

                  {/* Category Title */}
                  <div>
                    <span
                      style={{
                        fontSize: "clamp(1.2rem, 2.2vw, 1.75rem)",
                        fontWeight: 900,
                        letterSpacing: "-0.02em",
                        color: isSelected ? "#1F3123" : "#445648",
                        textTransform: "uppercase",
                        display: "block",
                        transition: "color 0.25s ease",
                      }}
                    >
                      {sol.title}
                    </span>
                    <span
                      style={{
                        fontSize: "0.68rem",
                        fontWeight: 600,
                        color: isSelected ? "#BE6C11" : "#6B7465",
                        letterSpacing: "0.06em",
                        marginTop: "2px",
                        display: "block",
                      }}
                    >
                      {sol.tagline}
                    </span>
                  </div>

                  {/* Selection Arrow Indicator */}
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      background: isSelected ? "#1F3123" : "transparent",
                      color: isSelected ? "#FBF7EF" : "#6B7465",
                      border: isSelected ? "1px solid #1F3123" : "1px solid #DECDB0",
                      transition: "all 0.25s ease",
                    }}
                  >
                    <ArrowRight size={14} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Dynamic Interactive Content Panel */}
          <div
            style={{
              background: "#F6EFE2",
              border: "1px solid #DECDB0",
              borderRadius: "6px",
              padding: "clamp(2rem, 4vw, 3.25rem)",
              boxShadow: "0 6px 24px rgba(31, 49, 35, 0.03)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "1.2rem" }}>
              <span
                style={{
                  fontSize: "0.6rem",
                  fontWeight: 800,
                  letterSpacing: "0.18em",
                  color: "#BE6C11",
                  textTransform: "uppercase",
                }}
              >
                Category {activeSolution.number} · {activeSolution.title}
              </span>
              <span
                style={{
                  fontSize: "0.58rem",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  color: "#6B7465",
                  textTransform: "uppercase",
                }}
              >
                Architecture Profile
              </span>
            </div>

            <h3
              style={{
                fontSize: "clamp(1.6rem, 3vw, 2.4rem)",
                fontWeight: 900,
                letterSpacing: "-0.025em",
                color: "#1F3123",
                textTransform: "uppercase",
                margin: "0 0 1rem",
              }}
            >
              {activeSolution.tagline}
            </h3>

            <p
              style={{
                fontSize: "clamp(0.95rem, 1.25vw, 1.08rem)",
                lineHeight: 1.65,
                color: "#445648",
                margin: "0 0 2rem",
                maxWidth: "600px",
              }}
            >
              {activeSolution.description}
            </p>

            {/* Visual Process Flow Diagram */}
            <div
              style={{
                background: "#FBF7EF",
                border: "1px solid #DECDB0",
                borderRadius: "4px",
                padding: "1.5rem",
                marginBottom: "2rem",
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
                Engineered Workflow Topology
              </span>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                }}
              >
                {activeSolution.visualFlow.map((node, i) => (
                  <div key={node} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div
                      style={{
                        padding: "6px 12px",
                        background: i === activeSolution.visualFlow.length - 1 ? "rgba(190, 108, 17, 0.08)" : "#F6EFE2",
                        border: i === activeSolution.visualFlow.length - 1 ? "1px solid #BE6C11" : "1px solid #DECDB0",
                        borderRadius: "3px",
                        fontSize: "0.68rem",
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        color: i === activeSolution.visualFlow.length - 1 ? "#BE6C11" : "#1F3123",
                        textTransform: "uppercase",
                      }}
                    >
                      {node}
                    </div>
                    {i < activeSolution.visualFlow.length - 1 && (
                      <span style={{ color: "#BE6C11", fontSize: "0.85rem", fontWeight: 700 }}>
                        →
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Capabilities Grid */}
            <div style={{ marginBottom: "2rem" }}>
              <span
                style={{
                  fontSize: "0.58rem",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#6B7465",
                  textTransform: "uppercase",
                  display: "block",
                  marginBottom: "0.85rem",
                }}
              >
                Core Capabilities
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {activeSolution.capabilities.map((cap) => (
                  <span
                    key={cap}
                    style={{
                      fontSize: "0.62rem",
                      fontWeight: 600,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      padding: "4px 10px",
                      background: "#FBF7EF",
                      border: "1px solid #DECDB0",
                      color: "#1F3123",
                      borderRadius: "2px",
                    }}
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Link to Detail Page */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
              <Link
                to={`/solutions/${activeSolution.slug}`}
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
                className="sol-link"
              >
                <span>EXPLORE {activeSolution.title} ARCHITECTURE</span>
                <ArrowRight size={14} strokeWidth={2.4} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 960px) {
          .solutions-grid {
            grid-template-columns: minmax(0, 0.42fr) minmax(0, 0.58fr) !important;
          }
        }
        .sol-link:hover {
          color: #BE6C11 !important;
          border-color: #BE6C11 !important;
        }
      `}</style>
    </section>
  );
}
