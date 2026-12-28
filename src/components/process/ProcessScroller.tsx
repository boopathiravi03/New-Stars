import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROCESS_STAGES } from "../../data/processData";
import ProcessNavigation from "./ProcessNavigation";
import ProcessStage from "./ProcessStage";
import ProcessScene, { ProcessSceneFallback } from "./ProcessScene";
import ProcessProgress from "./ProcessProgress";

gsap.registerPlugin(ScrollTrigger);

export default function ProcessScroller() {
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    // Only apply ScrollTrigger pinned experience on desktop (> 900px)
    const isDesktop = window.innerWidth > 900;
    if (!isDesktop || !containerRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
        onUpdate: (self) => {
          setScrollProgress(self.progress);
          const stageIdx = Math.min(
            PROCESS_STAGES.length - 1,
            Math.floor(self.progress * PROCESS_STAGES.length)
          );
          setActiveStageIndex(stageIdx);
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleSelectStage = (index: number) => {
    setActiveStageIndex(index);
    if (containerRef.current && window.innerWidth > 900) {
      const top = containerRef.current.offsetTop;
      const scrollHeight = containerRef.current.scrollHeight - window.innerHeight;
      const targetScroll = top + (index / (PROCESS_STAGES.length - 1)) * scrollHeight;
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  };

  const currentStage = PROCESS_STAGES[activeStageIndex];

  return (
    <section ref={containerRef} className="process-scroller-section">
      {/* DESKTOP 3-COLUMN STICKY VIEWPORT */}
      <div className="process-desktop-sticky">
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "0 clamp(1.5rem, 5vw, 5.5rem)",
            display: "grid",
            gridTemplateColumns: "240px 1.25fr 1.15fr",
            gap: "clamp(2rem, 3.5vw, 4rem)",
            height: "100%",
            boxSizing: "border-box",
            alignItems: "center",
          }}
        >
          {/* COLUMN 1: Sticky Process Navigation */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <ProcessNavigation
              activeStageIndex={activeStageIndex}
              onSelectStage={handleSelectStage}
            />
            <ProcessProgress
              progress={scrollProgress}
              activeStageIndex={activeStageIndex}
              totalStages={PROCESS_STAGES.length}
            />
          </div>

          {/* COLUMN 2: Large Stage Content & Deliverables */}
          <div style={{ padding: "0 1rem" }}>
            <ProcessStage stage={currentStage} />
          </div>

          {/* COLUMN 3: Sticky Evolving 3D Star Scene */}
          <div style={{ height: "540px", width: "100%" }}>
            <ProcessScene
              activeStageIndex={activeStageIndex}
              reducedMotion={reducedMotion}
            />
          </div>
        </div>
      </div>

      {/* MOBILE STACKED VIEWPORT (Screens <= 900px) */}
      <div className="process-mobile-flow">
        <div style={{ padding: "1rem clamp(1rem, 4vw, 2rem)", maxWidth: "600px", margin: "0 auto" }}>
          {PROCESS_STAGES.map((stage, idx) => (
            <div
              key={stage.slug}
              style={{
                background: "#FBF7EF",
                border: "1px solid #DECDB0",
                borderRadius: "4px",
                padding: "1.75rem",
                marginBottom: "2rem",
                boxShadow: "0 2px 14px rgba(31, 49, 35, 0.02)",
              }}
            >
              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.85rem" }}>
                <span style={{ fontSize: "0.62rem", fontWeight: 800, color: "#BE6C11", letterSpacing: "0.18em" }}>
                  {stage.label}
                </span>
                <span style={{ fontSize: "0.55rem", fontWeight: 700, color: "#4A5B4D" }}>
                  {stage.visualLabel}
                </span>
              </div>

              {/* Heading */}
              <h3
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 900,
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                  color: "#1F3123",
                  textTransform: "uppercase",
                  margin: "0 0 1rem 0",
                  whiteSpace: "pre-line",
                }}
              >
                {stage.heading}
              </h3>

              {/* Description */}
              <p style={{ fontSize: "0.9rem", lineHeight: 1.6, color: "#4A5B4D", margin: "0 0 1.5rem 0" }}>
                {stage.description}
              </p>

              {/* Visual preview for stage */}
              <div style={{ height: "200px", width: "100%", marginBottom: "1.5rem" }}>
                <ProcessSceneFallback activeStageIndex={idx} />
              </div>

              {/* Focus tags */}
              <div style={{ marginBottom: "1.25rem" }}>
                <div style={{ fontSize: "0.52rem", fontWeight: 800, letterSpacing: "0.16em", color: "#1F3123", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                  STAGE FOCUS:
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                  {stage.focus.map((f) => (
                    <span
                      key={f}
                      style={{
                        fontSize: "0.6rem",
                        fontWeight: 600,
                        background: "#F3EAD8",
                        border: "1px solid #DECDB0",
                        padding: "0.25rem 0.55rem",
                        borderRadius: "2px",
                        color: "#1F3123",
                      }}
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              {/* Deliverables: WHAT YOU GET */}
              <div style={{ background: "#F3EAD8", border: "1px solid #DECDB0", borderRadius: "3px", padding: "1rem" }}>
                <div style={{ fontSize: "0.52rem", fontWeight: 800, letterSpacing: "0.16em", color: "#BE6C11", textTransform: "uppercase", marginBottom: "0.6rem" }}>
                  WHAT YOU GET:
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {stage.deliverables.map((item) => (
                    <div key={item} style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.76rem", fontWeight: 600, color: "#1F3123" }}>
                      <span style={{ color: "#BE6C11" }}>✓</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (min-width: 901px) {
          .process-scroller-section {
            position: relative;
            height: 650vh;
          }
          .process-desktop-sticky {
            position: sticky;
            top: 0;
            height: 100vh;
            display: flex;
            align-items: center;
          }
          .process-mobile-flow {
            display: none;
          }
        }
        @media (max-width: 900px) {
          .process-scroller-section {
            height: auto;
          }
          .process-desktop-sticky {
            display: none;
          }
          .process-mobile-flow {
            display: block;
          }
        }
      `}</style>
    </section>
  );
}
