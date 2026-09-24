import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TECHNOLOGY_CATEGORIES, type TechnologyCategory } from "../../data/technologies";

// Specialized procedural visual for each category
function CategoryVisualDiagram({ category }: { category: TechnologyCategory }) {
  if (category.id === "frontend") {
    return (
      <div
        style={{
          width: "100%",
          height: "220px",
          background: "#FFFFFF",
          border: "1px solid #E2E5EA",
          borderRadius: "4px",
          padding: "1rem",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
        }}
      >
        {/* Browser Mockup Bar */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", paddingBottom: "0.5rem", borderBottom: "1px solid #E2E5EA" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#E2E5EA" }} />
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#E2E5EA" }} />
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#E2E5EA" }} />
          <span style={{ fontSize: "0.55rem", color: "#626875", marginLeft: "0.5rem", letterSpacing: "0.1em" }}>
            https://viewport.newstars.engine
          </span>
        </div>
        {/* Layered UI planes */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "0.75rem", flex: 1 }}>
          <div style={{ background: "#F7F8FA", border: "1px dashed #3B66FF", borderRadius: "2px", padding: "0.5rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <span style={{ fontSize: "0.5rem", fontWeight: 700, color: "#3B66FF" }}>NAV_HIERARCHY</span>
            <div style={{ height: "8px", background: "#E2E5EA", borderRadius: "1px" }} />
            <div style={{ height: "8px", width: "70%", background: "#E2E5EA", borderRadius: "1px" }} />
          </div>
          <div style={{ background: "#F7F8FA", border: "1px solid #E2E5EA", borderRadius: "2px", padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.5rem", fontWeight: 800, color: "#111216" }}>REACTIVE_CANVAS</span>
              <span style={{ fontSize: "0.5rem", color: "#3B66FF" }}>60 FPS // HYDRATED</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem" }}>
              <div style={{ height: "36px", background: "#FFFFFF", border: "1px solid #E2E5EA", borderRadius: "2px" }} />
              <div style={{ height: "36px", background: "#FFFFFF", border: "1px solid #E2E5EA", borderRadius: "2px" }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (category.id === "backend") {
    return (
      <div
        style={{
          width: "100%",
          height: "220px",
          background: "#FFFFFF",
          border: "1px solid #E2E5EA",
          borderRadius: "4px",
          padding: "1.25rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {["REQUEST", "API GATEWAY", "SERVICE", "DATABASE"].map((node, i) => (
            <div key={node} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div
                style={{
                  padding: "0.6rem 0.8rem",
                  background: i === 3 ? "#3B66FF" : "#F7F8FA",
                  color: i === 3 ? "#FFFFFF" : "#111216",
                  border: "1px solid #E2E5EA",
                  borderRadius: "2px",
                  fontSize: "0.55rem",
                  fontWeight: 800,
                  letterSpacing: "0.1em",
                }}
              >
                {node}
              </div>
              {i < 3 && (
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  style={{ color: "#3B66FF", fontSize: "0.85rem" }}
                >
                  →
                </motion.span>
              )}
            </div>
          ))}
        </div>
        <div style={{ fontSize: "0.55rem", color: "#626875", textAlign: "center", letterSpacing: "0.1em" }}>
          ASYNC PIPELINE // SUB-25MS LATENCY BUDGET
        </div>
      </div>
    );
  }

  if (category.id === "mobile") {
    return (
      <div
        style={{
          width: "100%",
          height: "220px",
          background: "#FFFFFF",
          border: "1px solid #E2E5EA",
          borderRadius: "4px",
          padding: "1rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "2rem",
        }}
      >
        {/* Device Chassis */}
        <div
          style={{
            width: "100px",
            height: "170px",
            border: "2px solid #111216",
            borderRadius: "16px",
            padding: "0.4rem",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "#F7F8FA",
          }}
        >
          <div style={{ width: "24px", height: "4px", background: "#111216", borderRadius: "2px", margin: "0 auto" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
            <div style={{ height: "18px", background: "#3B66FF", borderRadius: "2px", opacity: 0.8 }} />
            <div style={{ height: "14px", background: "#E2E5EA", borderRadius: "2px" }} />
            <div style={{ height: "14px", background: "#E2E5EA", borderRadius: "2px" }} />
          </div>
          <div style={{ width: "32px", height: "3px", background: "#111216", borderRadius: "2px", margin: "0 auto" }} />
        </div>

        {/* Layer breakdowns */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          {["Hardware Gestures", "State Reactive Engine", "Offline Cache (SQLite)", "Secure Biometrics"].map((item) => (
            <div key={item} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.62rem", color: "#111216", fontWeight: 600 }}>
              <span style={{ color: "#3B66FF" }}>✓</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (category.id === "ai-ml") {
    return (
      <div
        style={{
          width: "100%",
          height: "220px",
          background: "#FFFFFF",
          border: "1px solid #E2E5EA",
          borderRadius: "4px",
          padding: "1.25rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {["DATA", "MODEL", "INTELLIGENCE", "ACTION"].map((stage, i) => (
            <div key={stage} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div
                style={{
                  padding: "0.6rem 0.85rem",
                  background: i === 2 ? "#8B5CF6" : "#F7F8FA",
                  color: i === 2 ? "#FFFFFF" : "#111216",
                  border: `1px solid ${i === 2 ? "#8B5CF6" : "#E2E5EA"}`,
                  borderRadius: "2px",
                  fontSize: "0.55rem",
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                }}
              >
                {stage}
              </div>
              {i < 3 && <span style={{ color: "#8B5CF6", fontSize: "0.85rem" }}>→</span>}
            </div>
          ))}
        </div>
        <div style={{ fontSize: "0.55rem", color: "#626875", textAlign: "center", letterSpacing: "0.1em" }}>
          RAG CONTEXT PIPELINE // SEMANTIC VECTOR EMBEDDINGS
        </div>
      </div>
    );
  }

  // Generic fallback visual flow for other categories
  return (
    <div
      style={{
        width: "100%",
        height: "220px",
        background: "#FFFFFF",
        border: "1px solid #E2E5EA",
        borderRadius: "4px",
        padding: "1.25rem",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "1rem",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
        {category.flowSteps.map((step, idx) => (
          <div key={step} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span
              style={{
                fontSize: "0.58rem",
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: "#111216",
                background: "#F7F8FA",
                border: "1px solid #E2E5EA",
                padding: "0.45rem 0.75rem",
                borderRadius: "2px",
                textTransform: "uppercase",
              }}
            >
              {step}
            </span>
            {idx < category.flowSteps.length - 1 && (
              <span style={{ color: "#3B66FF", fontSize: "0.75rem" }}>→</span>
            )}
          </div>
        ))}
      </div>
      <div style={{ fontSize: "0.54rem", color: "#626875", textAlign: "center", letterSpacing: "0.1em" }}>
        {category.visualSummary}
      </div>
    </div>
  );
}

export default function TechnologyCategorySelector() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const selectedCategory = TECHNOLOGY_CATEGORIES[selectedIdx];

  return (
    <section
      style={{
        padding: "clamp(5rem, 10vh, 8.5rem) clamp(1.5rem, 5vw, 5.5rem)",
        maxWidth: "1400px",
        margin: "0 auto",
        boxSizing: "border-box",
      }}
    >
      {/* Section Subheader */}
      <div style={{ marginBottom: "clamp(2.5rem, 5vh, 4rem)" }}>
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
            ARCHITECTURE STACK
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
            MODULAR CAPABILITIES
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
            margin: 0,
          }}
        >
          INTERACTIVE<br />
          TECH CATEGORIES.
        </h2>
      </div>

      {/* DESKTOP SELECTOR (Screens > 900px) */}
      <div className="tech-selector-desktop">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "360px 1fr",
            gap: "clamp(2rem, 4vw, 4.5rem)",
            alignItems: "start",
          }}
        >
          {/* Left Rail: 8 Real Accessible Buttons */}
          <div
            role="tablist"
            aria-label="Technology Categories"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
              borderRight: "1px solid #E2E5EA",
              paddingRight: "2rem",
            }}
          >
            {TECHNOLOGY_CATEGORIES.map((cat, idx) => {
              const isActive = selectedIdx === idx;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={isActive}
                  id={`tab-${cat.id}`}
                  aria-controls={`panel-${cat.id}`}
                  onClick={() => setSelectedIdx(idx)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "1rem 1.25rem",
                    background: isActive ? "#F7F8FA" : "transparent",
                    border: `1px solid ${isActive ? "#3B66FF" : "transparent"}`,
                    borderRadius: "3px",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.2s ease",
                    outline: "none",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = "#FFFFFF";
                      e.currentTarget.style.borderColor = "#E2E5EA";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.borderColor = "transparent";
                    }
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "#3B66FF";
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                    <span
                      style={{
                        fontSize: "0.62rem",
                        fontWeight: 800,
                        letterSpacing: "0.16em",
                        color: isActive ? "#3B66FF" : "#626875",
                      }}
                    >
                      {cat.number}
                    </span>
                    <span
                      style={{
                        fontSize: "0.85rem",
                        fontWeight: isActive ? 800 : 600,
                        letterSpacing: "0.08em",
                        color: isActive ? "#111216" : "#626875",
                        textTransform: "uppercase",
                      }}
                    >
                      {cat.title}
                    </span>
                  </div>

                  <span
                    style={{
                      fontSize: "0.9rem",
                      color: isActive ? "#3B66FF" : "#626875",
                      transform: isActive ? "translateX(2px)" : "none",
                      transition: "transform 0.2s ease",
                    }}
                  >
                    →
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Panel: Large Dynamic Category Content */}
          <div
            ref={contentRef}
            role="tabpanel"
            id={`panel-${selectedCategory.id}`}
            aria-labelledby={`tab-${selectedCategory.id}`}
            style={{
              background: "#FFFFFF",
              border: "1px solid #E2E5EA",
              borderRadius: "4px",
              padding: "clamp(2rem, 4vw, 3.25rem)",
              boxShadow: "0 4px 20px rgba(17, 18, 22, 0.02)",
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCategory.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                {/* Meta Indicator */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1rem" }}>
                  <span
                    style={{
                      fontSize: "0.6rem",
                      fontWeight: 800,
                      letterSpacing: "0.2em",
                      color: "#3B66FF",
                    }}
                  >
                    LAYER {selectedCategory.number}
                  </span>
                  <span style={{ height: "1px", width: "24px", background: "#3B66FF", opacity: 0.4 }} />
                  <span
                    style={{
                      fontSize: "0.55rem",
                      fontWeight: 600,
                      letterSpacing: "0.12em",
                      color: "#626875",
                    }}
                  >
                    {selectedCategory.technologies.length} CORE TECHNOLOGIES
                  </span>
                </div>

                {/* Main Heading */}
                <h3
                  style={{
                    fontSize: "clamp(2rem, 3.4vw, 3rem)",
                    fontWeight: 900,
                    lineHeight: 1.05,
                    letterSpacing: "-0.03em",
                    color: "#111216",
                    textTransform: "uppercase",
                    margin: "0 0 1.25rem 0",
                  }}
                >
                  {selectedCategory.heading}
                </h3>

                {/* Description */}
                <p
                  style={{
                    fontSize: "1rem",
                    lineHeight: 1.6,
                    color: "#5F6470",
                    maxWidth: "680px",
                    margin: "0 0 2rem 0",
                  }}
                >
                  {selectedCategory.description}
                </p>

                {/* Technologies Pills */}
                <div style={{ marginBottom: "2rem" }}>
                  <div
                    style={{
                      fontSize: "0.55rem",
                      fontWeight: 800,
                      letterSpacing: "0.18em",
                      color: "#111216",
                      textTransform: "uppercase",
                      marginBottom: "0.75rem",
                    }}
                  >
                    PROVEN STACK & RUNTIMES:
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                    {selectedCategory.technologies.map((tech) => (
                      <span
                        key={tech}
                        style={{
                          fontSize: "0.65rem",
                          fontWeight: 700,
                          letterSpacing: "0.1em",
                          color: "#111216",
                          background: "#F7F8FA",
                          border: "1px solid #E2E5EA",
                          padding: "0.4rem 0.85rem",
                          borderRadius: "2px",
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Category Specialized Architecture Diagram */}
                <div>
                  <div
                    style={{
                      fontSize: "0.55rem",
                      fontWeight: 800,
                      letterSpacing: "0.18em",
                      color: "#111216",
                      textTransform: "uppercase",
                      marginBottom: "0.75rem",
                    }}
                  >
                    PROCEDURAL DATA & INTERFACE FLOW:
                  </div>
                  <CategoryVisualDiagram category={selectedCategory} />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* MOBILE ACCORDION (Screens <= 900px) */}
      <div className="tech-selector-mobile">
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {TECHNOLOGY_CATEGORIES.map((cat, idx) => {
            const isExpanded = selectedIdx === idx;
            return (
              <div
                key={cat.id}
                style={{
                  background: "#FFFFFF",
                  border: `1px solid ${isExpanded ? "#3B66FF" : "#E2E5EA"}`,
                  borderRadius: "4px",
                  overflow: "hidden",
                  transition: "border-color 0.25s ease",
                }}
              >
                {/* Accordion Header Button */}
                <button
                  onClick={() => setSelectedIdx(isExpanded ? -1 : idx)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "1.25rem",
                    background: isExpanded ? "#F7F8FA" : "#FFFFFF",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <span style={{ fontSize: "0.65rem", fontWeight: 800, color: "#3B66FF" }}>
                      {cat.number}
                    </span>
                    <span style={{ fontSize: "0.95rem", fontWeight: 800, color: "#111216", textTransform: "uppercase" }}>
                      {cat.title}
                    </span>
                  </div>
                  <span style={{ fontSize: "0.9rem", color: "#626875" }}>
                    {isExpanded ? "↑" : "↓"}
                  </span>
                </button>

                {/* Accordion Body */}
                {isExpanded && (
                  <div style={{ padding: "1.25rem", borderTop: "1px solid #E2E5EA" }}>
                    <p style={{ fontSize: "0.85rem", lineHeight: 1.6, color: "#5F6470", margin: "0 0 1.25rem 0" }}>
                      {cat.description}
                    </p>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.25rem" }}>
                      {cat.technologies.map((t) => (
                        <span
                          key={t}
                          style={{
                            fontSize: "0.6rem",
                            fontWeight: 700,
                            padding: "0.3rem 0.6rem",
                            background: "#F7F8FA",
                            border: "1px solid #E2E5EA",
                            borderRadius: "2px",
                            color: "#111216",
                          }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <CategoryVisualDiagram category={cat} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (min-width: 901px) {
          .tech-selector-desktop { display: block; }
          .tech-selector-mobile { display: none; }
        }
        @media (max-width: 900px) {
          .tech-selector-desktop { display: none; }
          .tech-selector-mobile { display: block; }
        }
      `}</style>
    </section>
  );
}
