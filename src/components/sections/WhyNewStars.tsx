import { useState, useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const PRINCIPLES = [
  {
    number: "01",
    title: "STARTUP FIRST",
    explanation: "We understand the speed, uncertainty and constraints of early-stage products. We build for velocity without sacrificing quality.",
    highlight: "Speed & Conviction",
  },
  {
    number: "02",
    title: "MVP FOCUSED",
    explanation: "We cut through vanity features to architect what actually validates product-market fit, generates early revenue, and secures your next round.",
    highlight: "High Impact Core",
  },
  {
    number: "03",
    title: "AI READY",
    explanation: "Every digital system we build is architected from day one to integrate state-of-the-art LLMs, automated agents, and intelligent data pipelines.",
    highlight: "Native Intelligence",
  },
  {
    number: "04",
    title: "SCALABLE ENGINEERING",
    explanation: "Clean modular architectures, rigorous type safety, and elastic cloud foundations engineered to seamlessly scale from 10 to 100,000+ active users.",
    highlight: "Zero Technical Debt",
  },
  {
    number: "05",
    title: "TRANSPARENT PROCESS",
    explanation: "Direct access to senior engineers, weekly production deployments, continuous Slack integration, and complete architectural transparency.",
    highlight: "Direct Access",
  },
  {
    number: "06",
    title: "LONG-TERM PARTNER",
    explanation: "We stay with you beyond product launch—optimizing telemetry, iterating user feedback, and scaling engineering alongside your company.",
    highlight: "Continuous Growth",
  },
];

export default function WhyNewStars() {
  const [activeIdx, setActiveIdx] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Track scroll progress across the principles to activate them one by one
      itemsRef.current.forEach((item, idx) => {
        if (!item) return;

        ScrollTrigger.create({
          trigger: item,
          start: "top 65%",
          end: "bottom 35%",
          onEnter: () => setActiveIdx(idx),
          onEnterBack: () => setActiveIdx(idx),
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="why-new-stars"
      style={{
        background: "#F6EFE2",
        padding: "clamp(4rem, 8vh, 6rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
        overflowX: "clip",
      }}
      aria-label="Why New Stars"
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: "clamp(3rem, 6vw, 6rem)",
        }}
        className="why-grid"
      >
        {/* Left Column: Large Editorial Heading (Sticky on Desktop) */}
        <div className="why-sticky-col">
          <div style={{ position: "sticky", top: "120px" }}>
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
              Principles
            </p>

            <h2
              style={{
                fontSize: "clamp(2.5rem, 6vw, 5.5rem)",
                fontWeight: 900,
                letterSpacing: "-0.035em",
                lineHeight: 0.93,
                color: "#1F3123",
                textTransform: "uppercase",
                margin: "0 0 clamp(1.2rem, 2.5vh, 2rem)",
              }}
            >
              WHY<br />
              NEW STARS?
            </h2>

            <p
              style={{
                fontSize: "clamp(0.95rem, 1.25vw, 1.1rem)",
                lineHeight: 1.65,
                color: "#445648",
                maxWidth: "420px",
                margin: "0 0 2rem",
              }}
            >
              We combine startup velocity with senior engineering craftsmanship to turn high-ambition concepts into enduring category leaders.
            </p>

            {/* Active progress indicator */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.6rem",
                padding: "6px 12px",
                background: "#FBF7EF",
                border: "1px solid #DECDB0",
                borderRadius: "2px",
                boxShadow: "0 2px 8px rgba(31, 49, 35, 0.04)",
              }}
              className="why-progress-badge"
            >
              <span
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: "#BE6C11",
                }}
              />
              <span
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#1F3123",
                  textTransform: "uppercase",
                }}
              >
                Principle {PRINCIPLES[activeIdx].number} · {PRINCIPLES[activeIdx].highlight}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Principles Vertical Timeline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "clamp(2rem, 4vh, 3.5rem)" }}>
          {PRINCIPLES.map((item, idx) => {
            const isActive = activeIdx === idx;

            return (
              <div
                key={item.number}
                ref={(el) => {
                  itemsRef.current[idx] = el;
                }}
                style={{
                  background: isActive ? "#FBF7EF" : "transparent",
                  border: "none",
                  borderBottom: "1px solid #DECDB0",
                  borderRadius: "2px",
                  padding: "clamp(1.75rem, 3.2vw, 2.35rem)",
                  boxShadow: "none",
                  transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                  position: "relative",
                  overflow: "hidden",
                  minWidth: 0,
                }}
              >
                {/* Active accent vertical line indicator on the left edge */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    bottom: 0,
                    width: "3px",
                    background: isActive ? "#BE6C11" : "transparent",
                    transition: "background 0.3s ease",
                  }}
                />

                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    marginBottom: "1rem",
                  }}
                >
                  <span
                    style={{
                      fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
                      fontWeight: 900,
                      letterSpacing: "-0.04em",
                      color: isActive ? "#BE6C11" : "#6B7465",
                      fontVariantNumeric: "tabular-nums",
                      transition: "color 0.3s ease",
                      lineHeight: 1,
                    }}
                  >
                    {item.number}
                  </span>

                  <span
                    style={{
                      fontSize: "0.58rem",
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      padding: "2px 8px",
                      borderRadius: "2px",
                      background: isActive ? "rgba(190, 108, 17, 0.08)" : "#F6EFE2",
                      border: isActive ? "1px solid rgba(190, 108, 17, 0.2)" : "1px solid #DECDB0",
                      color: isActive ? "#BE6C11" : "#6B7465",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {item.highlight}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: "clamp(1.3rem, 2.4vw, 1.85rem)",
                    fontWeight: 900,
                    letterSpacing: "-0.02em",
                    color: isActive ? "#1F3123" : "#445648",
                    margin: "0 0 0.75rem",
                    textTransform: "uppercase",
                    transition: "color 0.3s ease",
                  }}
                >
                  {item.title}
                </h3>

                <p
                  style={{
                    fontSize: "clamp(0.88rem, 1.15vw, 1rem)",
                    lineHeight: 1.65,
                    color: isActive ? "#1F3123" : "#6B7465",
                    margin: 0,
                    maxWidth: "560px",
                    transition: "color 0.3s ease",
                  }}
                >
                  {item.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (min-width: 960px) {
          .why-grid {
            grid-template-columns: minmax(0, 0.42fr) minmax(0, 0.58fr) !important;
          }
        }
        @media (max-width: 959px) {
          .why-progress-badge {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}
