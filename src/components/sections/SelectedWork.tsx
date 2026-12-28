import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "../../router";
import FarmTradingVisual from "../work/FarmTradingVisual";
import VissionHealthVisual from "../work/VissionHealthVisual";
import TribalLinguaVisual from "../work/TribalLinguaVisual";
import RevealBlock from "../ui/RevealBlock";

interface ProjectItem {
  number: string;
  id: string;
  category: string;
  categoryBg: string;
  categoryColor: string;
  kind: string;
  title: string;
  subtitle: string;
  subtitleColor: string;
  description: string;
  tags: string[];
  to: string;
  renderVisual: () => ReactNode;
}

const PROJECTS: ProjectItem[] = [
  {
    number: "01",
    id: "farm-trading",
    category: "AGRITECH",
    categoryBg: "rgba(16, 185, 129, 0.12)",
    categoryColor: "#047857",
    kind: "SELECTED PROJECT / PRODUCT CONCEPT",
    title: "FARM TRADING",
    subtitle: "AI-Powered Agricultural Supply Chain Platform",
    subtitleColor: "#BE6C11",
    description:
      "An AI-powered transparent agricultural supply-chain platform connecting farmers, verified pickup and logistics partners, dealers and agricultural service providers.",
    tags: ["AI", "WEB", "MOBILE", "CLOUD"],
    to: "/work/farm-trading",
    renderVisual: () => <FarmTradingVisual />,
  },
  {
    number: "02",
    id: "vission-health",
    category: "HEALTHTECH",
    categoryBg: "rgba(13, 148, 136, 0.12)",
    categoryColor: "#0F766E",
    kind: "SELECTED PROJECT / PRODUCT CONCEPT",
    title: "VISSION HEALTH",
    subtitle: "AI-Powered Rural Healthcare Platform",
    subtitleColor: "#0F766E",
    description:
      "An AI-assisted healthcare platform concept designed to support frontline healthcare workflows, patient assessment and access to healthcare services.",
    tags: ["FLUTTER", "AI", "FASTAPI", "CLOUD"],
    to: "/work/vission-health",
    renderVisual: () => <VissionHealthVisual />,
  },
  {
    number: "03",
    id: "tribal-lingua-ai",
    category: "AI / LANGUAGE TECHNOLOGY",
    categoryBg: "rgba(190, 108, 17, 0.12)",
    categoryColor: "#BE6C11",
    kind: "SELECTED PROJECT / PROTOTYPE",
    title: "TRIBAL LINGUA AI",
    subtitle: "Multilingual AI Language Platform",
    subtitleColor: "#9E7B4F",
    description:
      "An AI language technology prototype exploring translation and learning support for underserved Indian languages.",
    tags: ["PYTHON", "FASTAPI", "AI", "INDICTRANS2"],
    to: "/work/tribal-lingua-ai",
    renderVisual: () => <TribalLinguaVisual />,
  },
];

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 56 : -56,
    opacity: 0,
    scale: 0.985,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -56 : 56,
    opacity: 0,
    scale: 0.985,
  }),
};

export default function SelectedWork() {
  const [[activeIndex, direction], setSlide] = useState<[number, number]>([0, 1]);
  const project = PROJECTS[activeIndex];

  const goTo = (nextIdx: number) => {
    const normalized = (nextIdx + PROJECTS.length) % PROJECTS.length;
    if (normalized === activeIndex) return;
    setSlide([normalized, nextIdx > activeIndex ? 1 : -1]);
  };

  const handlePrev = () => {
    const nextIdx = (activeIndex - 1 + PROJECTS.length) % PROJECTS.length;
    setSlide([nextIdx, -1]);
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % PROJECTS.length;
    setSlide([nextIdx, 1]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") handleNext();
    if (e.key === "ArrowLeft") handlePrev();
  };

  const progressPct = ((activeIndex + 1) / PROJECTS.length) * 100;

  return (
    <section
      id="work"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      style={{
        background: "#FBF7EF",
        padding: "clamp(4rem, 8vh, 5.75rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
        outline: "none",
      }}
      aria-label="Selected Work & Case Studies"
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Header Row: Title + Carousel Controls */}
        <div
          className="sw-header-row"
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1.75rem",
            marginBottom: "clamp(2rem, 4vh, 2.75rem)",
          }}
        >
          <RevealBlock>
            <p
              style={{
                fontSize: "0.6rem",
                fontWeight: 700,
                letterSpacing: "0.24em",
                textTransform: "uppercase",
                color: "#BE6C11",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                margin: "0 0 0.9rem 0",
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
              Selected Work
            </p>

            <h2
              style={{
                fontSize: "clamp(2.2rem, 5vw, 4rem)",
                fontWeight: 900,
                letterSpacing: "-0.035em",
                lineHeight: 0.95,
                color: "#1F3123",
                textTransform: "uppercase",
                margin: 0,
              }}
            >
              IDEAS MADE REAL.
            </h2>
          </RevealBlock>

          {/* Counter + Prev / Next Buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: "#445648",
                fontVariantNumeric: "tabular-nums",
                marginRight: "0.35rem",
              }}
            >
              <span style={{ color: "#1F3123" }}>{project.number}</span>
              <span style={{ color: "#6B7465" }}> / 0{PROJECTS.length}</span>
            </span>

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous project"
              className="sw-nav-btn"
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "2px",
                border: "1px solid #DECDB0",
                background: "#F6EFE2",
                color: "#1F3123",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s ease",
              }}
            >
              <ArrowLeft size={16} strokeWidth={2.2} />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next project"
              className="sw-next-btn"
              style={{
                height: "44px",
                padding: "0 1.25rem",
                borderRadius: "2px",
                border: "1px solid #1F3123",
                background: "#1F3123",
                color: "#FBF7EF",
                fontSize: "0.66rem",
                fontWeight: 800,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                transition: "all 0.2s ease",
              }}
            >
              <span>Next Project</span>
              <ArrowRight size={14} strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* Project Selector Tabs */}
        <div
          role="tablist"
          aria-label="Choose a project"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.5rem",
            marginBottom: "1.25rem",
          }}
        >
          {PROJECTS.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => goTo(idx)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.55rem 1rem",
                  borderRadius: "2px",
                  border: active ? "1px solid #BE6C11" : "1px solid #DECDB0",
                  background: active ? "rgba(190, 108, 17, 0.1)" : "#F6EFE2",
                  color: active ? "#1F3123" : "#445648",
                  fontSize: "0.66rem",
                  fontWeight: active ? 800 : 600,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  transition: "all 0.2s ease",
                }}
              >
                <span style={{ color: active ? "#BE6C11" : "#6B7465", fontVariantNumeric: "tabular-nums" }}>
                  {item.number}
                </span>
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>

        {/* Single Animated Showcase Stage */}
        <div
          style={{
            position: "relative",
            background: "#F6EFE2",
            border: "1px solid #DECDB0",
            borderRadius: "6px",
            overflow: "hidden",
          }}
        >
          {/* Animated Progress Bar */}
          <div
            aria-hidden="true"
            style={{
              height: "3px",
              width: "100%",
              background: "#E7DBC5",
              position: "relative",
            }}
          >
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{
                height: "100%",
                background: "#BE6C11",
              }}
            />
          </div>

          {/* Animated Slide Content */}
          <div
            style={{
              padding: "clamp(1.5rem, 3.5vw, 2.75rem)",
              minHeight: "clamp(360px, 46vh, 460px)",
              display: "flex",
              alignItems: "center",
            }}
          >
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={project.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="sw-slide-grid"
                style={{
                  width: "100%",
                  display: "grid",
                  gridTemplateColumns: "1fr",
                  gap: "clamp(1.75rem, 3.5vw, 3.25rem)",
                  alignItems: "center",
                }}
              >
                {/* Visual */}
                <div
                  style={{
                    borderRadius: "6px",
                    overflow: "hidden",
                    background: "#FBF7EF",
                    border: "1px solid #DECDB0",
                  }}
                >
                  {project.renderVisual()}
                </div>

                {/* Details */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.6rem",
                      marginBottom: "0.9rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.58rem",
                        fontWeight: 700,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        padding: "3px 8px",
                        background: project.categoryBg,
                        color: project.categoryColor,
                        borderRadius: "2px",
                      }}
                    >
                      {project.category}
                    </span>
                    <span
                      style={{
                        fontSize: "0.58rem",
                        fontWeight: 700,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: "#6B7465",
                      }}
                    >
                      {project.kind}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontSize: "clamp(1.85rem, 3.4vw, 2.75rem)",
                      fontWeight: 900,
                      letterSpacing: "-0.025em",
                      color: "#1F3123",
                      textTransform: "uppercase",
                      margin: "0 0 0.5rem",
                      lineHeight: 1.02,
                    }}
                  >
                    {project.title}
                  </h3>

                  <p
                    style={{
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      color: project.subtitleColor,
                      textTransform: "uppercase",
                      margin: "0 0 1rem",
                    }}
                  >
                    {project.subtitle}
                  </p>

                  <p
                    style={{
                      fontSize: "clamp(0.9rem, 1.15vw, 1rem)",
                      lineHeight: 1.65,
                      color: "#445648",
                      maxWidth: "520px",
                      margin: "0 0 1.5rem",
                    }}
                  >
                    {project.description}
                  </p>

                  {/* Tags */}
                  <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "2rem" }}>
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontSize: "0.58rem",
                          fontWeight: 600,
                          letterSpacing: "0.12em",
                          textTransform: "uppercase",
                          padding: "3px 8px",
                          background: "#FBF7EF",
                          border: "1px solid #DECDB0",
                          color: "#1F3123",
                          borderRadius: "2px",
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", flexWrap: "wrap" }}>
                    <Link
                      to={project.to}
                      className="proj-link"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.55rem",
                        fontSize: "0.66rem",
                        fontWeight: 800,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        color: "#1F3123",
                        borderBottom: "1.5px solid #1F3123",
                        paddingBottom: "4px",
                        transition: "color 0.25s ease, border-color 0.25s ease",
                      }}
                    >
                      <span>Explore Case Study</span>
                      <span className="proj-arrow" style={{ transition: "transform 0.25s ease" }}>
                        <ArrowRight size={14} strokeWidth={2.2} />
                      </span>
                    </Link>

                    <button
                      type="button"
                      onClick={handleNext}
                      style={{
                        fontSize: "0.64rem",
                        fontWeight: 700,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: "#BE6C11",
                      }}
                    >
                      Skip to next →
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 960px) {
          .sw-slide-grid {
            grid-template-columns: minmax(0, 0.54fr) minmax(0, 0.46fr) !important;
          }
        }
        .sw-nav-btn:hover {
          border-color: #1F3123 !important;
          background: #FBF7EF !important;
        }
        .sw-next-btn:hover {
          background: #BE6C11 !important;
          border-color: #BE6C11 !important;
        }
        .proj-link:hover .proj-arrow {
          transform: translateX(5px);
        }
        .proj-link:hover {
          color: #BE6C11 !important;
          border-color: #BE6C11 !important;
        }
      `}</style>
    </section>
  );
}
