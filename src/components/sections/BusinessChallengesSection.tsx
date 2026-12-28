import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { CHALLENGES_DATA } from "../../data/challengesData";
import { useRouter } from "../../router";

export default function BusinessChallengesSection() {
  const { navigate } = useRouter();
  const [selectedId, setSelectedId] = useState(CHALLENGES_DATA[0].id);
  const activeChallenge = CHALLENGES_DATA.find((c) => c.id === selectedId) || CHALLENGES_DATA[0];

  return (
    <section
      id="challenges"
      style={{
        background: "#F6EFE2",
        padding: "clamp(6rem, 12vh, 10rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
        borderTop: "1px solid #DECDB0",
      }}
      aria-label="What are you trying to solve?"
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
            What Are You Trying To Solve?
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
            FROM PROBLEM<br />
            TO POSSIBILITY.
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
            Select your current technical or product bottleneck to explore our architectural approach and deliverables.
          </p>
        </div>

        {/* ── CONSULTATION INTERFACE GRID ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "clamp(2.5rem, 5vw, 4.5rem)",
            alignItems: "start",
          }}
          className="challenges-grid"
        >
          {/* Left: 8 Interactive Problem Statements */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
            }}
            role="tablist"
            aria-label="Business Challenges"
          >
            {CHALLENGES_DATA.map((ch, idx) => {
              const isSelected = selectedId === ch.id;

              return (
                <button
                  key={ch.id}
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(ch.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "clamp(1rem, 2vh, 1.35rem) 1.25rem",
                    background: isSelected ? "#FBF7EF" : "transparent",
                    border: isSelected ? "1px solid #1F3123" : "1px solid #DECDB0",
                    borderRadius: "4px",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.25s ease",
                    boxShadow: isSelected ? "0 4px 16px rgba(31, 49, 35, 0.05)" : "none",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = "#FBF7EF";
                      e.currentTarget.style.borderColor = "#CFAC7F";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.borderColor = "#DECDB0";
                    }
                  }}
                >
                  <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem" }}>
                    <span
                      style={{
                        fontSize: "0.62rem",
                        fontWeight: 700,
                        color: isSelected ? "#BE6C11" : "#6B7465",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span
                      style={{
                        fontSize: "clamp(0.85rem, 1.1vw, 0.98rem)",
                        fontWeight: isSelected ? 800 : 600,
                        color: isSelected ? "#1F3123" : "#445648",
                        transition: "color 0.2s ease",
                      }}
                    >
                      &ldquo;{ch.problem}&rdquo;
                    </span>
                  </div>

                  <span
                    style={{
                      color: isSelected ? "#BE6C11" : "#CBD5E1",
                      transform: isSelected ? "translateX(2px)" : "translateX(0)",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <ArrowRight size={14} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Approach & Solution Consultation Response */}
          <div
            style={{
              background: "#FBF7EF",
              border: "1px solid #DECDB0",
              borderRadius: "6px",
              padding: "clamp(2rem, 4vw, 3rem)",
              boxShadow: "0 8px 30px rgba(31, 49, 35, 0.04)",
              position: "relative",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "1.2rem", borderBottom: "1px solid #E7DBC5", paddingBottom: "0.85rem" }}>
              <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.16em", color: "#BE6C11", textTransform: "uppercase" }}>
                New Stars Strategic Approach
              </span>
              <span style={{ fontSize: "0.62rem", fontWeight: 700, color: "#1F3123", background: "#F6EFE2", padding: "2px 8px", borderRadius: "2px", border: "1px solid #DECDB0" }}>
                Est. {activeChallenge.timeline}
              </span>
            </div>

            <p style={{ fontSize: "0.72rem", fontWeight: 700, color: "#6B7465", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 0.5rem" }}>
              Selected Challenge
            </p>

            <h3
              style={{
                fontSize: "clamp(1.3rem, 2.2vw, 1.85rem)",
                fontWeight: 900,
                letterSpacing: "-0.02em",
                color: "#1F3123",
                margin: "0 0 1rem",
              }}
            >
              &ldquo;{activeChallenge.problem}&rdquo;
            </h3>

            <p style={{ fontSize: "0.95rem", lineHeight: 1.65, color: "#445648", margin: "0 0 2rem" }}>
              {activeChallenge.diagnosis}
            </p>

            {/* Approach Flow Sequence */}
            <div style={{ background: "#F6EFE2", border: "1px solid #DECDB0", borderRadius: "4px", padding: "1.25rem", marginBottom: "2rem" }}>
              <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", color: "#6B7465", textTransform: "uppercase", display: "block", marginBottom: "0.85rem" }}>
                Execution Methodology
              </span>

              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.6rem" }}>
                {activeChallenge.approach.map((step, idx) => (
                  <div key={step} style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <span
                      style={{
                        fontSize: "0.65rem",
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        color: idx === activeChallenge.approach.length - 1 ? "#BE6C11" : "#1F3123",
                        background: "#FBF7EF",
                        border: idx === activeChallenge.approach.length - 1 ? "1px solid #BE6C11" : "1px solid #DECDB0",
                        padding: "4px 8px",
                        borderRadius: "2px",
                      }}
                    >
                      {step}
                    </span>
                    {idx < activeChallenge.approach.length - 1 && (
                      <span style={{ color: "#6B7465", fontSize: "0.75rem" }}>→</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Deliverables */}
            <div style={{ marginBottom: "2.5rem" }}>
              <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.14em", color: "#6B7465", textTransform: "uppercase", display: "block", marginBottom: "0.75rem" }}>
                Key Engineering Deliverables
              </span>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                {activeChallenge.deliverables.map((item) => (
                  <li key={item} style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.88rem", fontWeight: 600, color: "#1F3123" }}>
                    <CheckCircle2 size={15} color="#BE6C11" strokeWidth={2.4} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA Button */}
            <button
              onClick={() => navigate("/contact")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.6rem",
                padding: "0.85rem 1.85rem",
                background: "#1F3123",
                color: "#FBF7EF",
                fontSize: "0.65rem",
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                borderRadius: "2px",
                cursor: "pointer",
                border: "none",
                transition: "background 0.2s ease, transform 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#BE6C11";
                e.currentTarget.style.transform = "translateX(2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#1F3123";
                e.currentTarget.style.transform = "translateX(0)";
              }}
            >
              <span>{activeChallenge.ctaText}</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 960px) {
          .challenges-grid {
            grid-template-columns: minmax(0, 0.45fr) minmax(0, 0.55fr) !important;
          }
        }
      `}</style>
    </section>
  );
}
