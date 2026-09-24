import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROCESS_STEPS } from "../../data/processData";
import ProcessNavigation from "./ProcessNavigation";
import ProcessVisualization from "./ProcessVisualization";

gsap.registerPlugin(ScrollTrigger);

export default function ProcessScroller() {
  const [activeStep, setActiveStep] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    // Only apply heavy ScrollTrigger pinning on desktop screens > 900px
    const isDesktop = window.innerWidth > 900;
    if (!isDesktop || !containerRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => {
          const stepIndex = Math.min(
            PROCESS_STEPS.length - 1,
            Math.floor(self.progress * PROCESS_STEPS.length)
          );
          setActiveStep(stepIndex);
        },
      });
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const handleSelectStep = (index: number) => {
    setActiveStep(index);
    if (containerRef.current && window.innerWidth > 900) {
      const top = containerRef.current.offsetTop;
      const scrollHeight = containerRef.current.scrollHeight - window.innerHeight;
      const targetScroll = top + (index / (PROCESS_STEPS.length - 1)) * scrollHeight;
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  };

  const currentStep = PROCESS_STEPS[activeStep];

  return (
    <div ref={containerRef} className="process-scroller-container">
      {/* DESKTOP STICKY VIEW */}
      <div className="process-desktop-wrapper">
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "0 clamp(1.5rem, 5vw, 5.5rem)",
            display: "grid",
            gridTemplateColumns: "320px 1fr",
            gap: "clamp(2rem, 4vw, 4.5rem)",
            height: "100%",
            boxSizing: "border-box",
            alignItems: "center",
          }}
        >
          {/* Left Column: Process Navigation */}
          <div style={{ height: "100%", display: "flex", alignItems: "center" }}>
            <ProcessNavigation activeStep={activeStep} onSelectStep={handleSelectStep} />
          </div>

          {/* Right Column: Visualization + Active Step Content */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.15fr 1fr",
              gap: "2.5rem",
              alignItems: "center",
              background: "#FFFFFF",
              border: "1px solid #E3E6EB",
              borderRadius: "4px",
              padding: "2.5rem",
              boxShadow: "0 4px 24px rgba(17, 18, 22, 0.03)",
              minHeight: "560px",
            }}
          >
            {/* Visual System (One primary 3D Canvas) */}
            <div style={{ height: "460px", width: "100%" }}>
              <ProcessVisualization activeStep={activeStep} reducedMotion={reducedMotion} />
            </div>

            {/* Active Content Panel */}
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              {/* Step Sub-label */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.85rem" }}>
                <span
                  style={{
                    fontSize: "0.6rem",
                    fontWeight: 800,
                    letterSpacing: "0.22em",
                    color: "#3B66FF",
                    textTransform: "uppercase",
                  }}
                >
                  {currentStep.phaseLabel}
                </span>
                <span style={{ height: "1px", width: "28px", background: "#3B66FF", opacity: 0.4 }} />
                <span
                  style={{
                    fontSize: "0.55rem",
                    fontWeight: 700,
                    letterSpacing: "0.14em",
                    color: "#626875",
                    textTransform: "uppercase",
                  }}
                >
                  OUTPUT: {currentStep.tangibleOutput}
                </span>
              </div>

              {/* Large Editorial Heading */}
              <h2
                style={{
                  fontSize: "clamp(2rem, 3.2vw, 2.85rem)",
                  fontWeight: 900,
                  lineHeight: 1.05,
                  letterSpacing: "-0.03em",
                  color: "#111216",
                  textTransform: "uppercase",
                  margin: "0 0 1.25rem 0",
                  whiteSpace: "pre-line",
                }}
              >
                {currentStep.heading}
              </h2>

              {/* Description */}
              <p
                style={{
                  fontSize: "0.95rem",
                  lineHeight: 1.6,
                  color: "#5F6470",
                  margin: "0 0 1.75rem 0",
                }}
              >
                {currentStep.description}
              </p>

              {/* Meaning if present */}
              {currentStep.meaning && (
                <div
                  style={{
                    display: "inline-block",
                    padding: "0.4rem 0.8rem",
                    background: "#F7F8FA",
                    borderLeft: "2px solid #3B66FF",
                    fontSize: "0.65rem",
                    fontWeight: 700,
                    letterSpacing: "0.16em",
                    color: "#111216",
                    textTransform: "uppercase",
                    marginBottom: "1.75rem",
                  }}
                >
                  {currentStep.meaning}
                </div>
              )}

              {/* Special Tech Nodes for BUILD step */}
              {currentStep.techNodes && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <div
                    style={{
                      fontSize: "0.54rem",
                      fontWeight: 800,
                      letterSpacing: "0.18em",
                      color: "#111216",
                      textTransform: "uppercase",
                      marginBottom: "0.5rem",
                    }}
                  >
                    INTEGRATED SUBSYSTEMS:
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {currentStep.techNodes.map((tech) => (
                      <span
                        key={tech}
                        style={{
                          fontSize: "0.58rem",
                          fontWeight: 700,
                          letterSpacing: "0.12em",
                          color: "#3B66FF",
                          background: "rgba(59, 102, 255, 0.08)",
                          padding: "0.25rem 0.6rem",
                          borderRadius: "2px",
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Deliverables List */}
              <div>
                <div
                  style={{
                    fontSize: "0.54rem",
                    fontWeight: 800,
                    letterSpacing: "0.18em",
                    color: "#111216",
                    textTransform: "uppercase",
                    marginBottom: "0.75rem",
                  }}
                >
                  KEY DELIVERABLES:
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "0.5rem 1rem",
                  }}
                >
                  {currentStep.deliverables.map((item) => (
                    <div
                      key={item}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.45rem",
                        fontSize: "0.75rem",
                        color: "#111216",
                        fontWeight: 500,
                      }}
                    >
                      <span style={{ color: "#3B66FF", fontSize: "0.85rem", lineHeight: 1 }}>•</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE STACKED VIEW (Screens <= 900px) */}
      <div className="process-mobile-wrapper">
        <div style={{ padding: "1rem clamp(1rem, 4vw, 2rem)", maxWidth: "600px", margin: "0 auto" }}>
          {PROCESS_STEPS.map((step, idx) => (
            <div
              key={step.slug}
              style={{
                background: "#FFFFFF",
                border: "1px solid #E3E6EB",
                borderRadius: "4px",
                padding: "1.75rem",
                marginBottom: "2rem",
                boxShadow: "0 2px 14px rgba(17, 18, 22, 0.02)",
              }}
            >
              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                <span
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 800,
                    letterSpacing: "0.2em",
                    color: "#3B66FF",
                  }}
                >
                  {step.phaseLabel}
                </span>
                <span
                  style={{
                    fontSize: "0.54rem",
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    color: "#626875",
                  }}
                >
                  {step.tangibleOutput}
                </span>
              </div>

              <h3
                style={{
                  fontSize: "1.65rem",
                  fontWeight: 900,
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                  color: "#111216",
                  textTransform: "uppercase",
                  margin: "0 0 1rem 0",
                  whiteSpace: "pre-line",
                }}
              >
                {step.heading}
              </h3>

              <p style={{ fontSize: "0.88rem", lineHeight: 1.6, color: "#5F6470", margin: "0 0 1.5rem 0" }}>
                {step.description}
              </p>

              {/* Lightweight visual preview */}
              <div style={{ height: "200px", width: "100%", marginBottom: "1.5rem" }}>
                <ProcessVisualization activeStep={idx} reducedMotion={true} />
              </div>

              {/* Deliverables */}
              <div>
                <div
                  style={{
                    fontSize: "0.54rem",
                    fontWeight: 800,
                    letterSpacing: "0.18em",
                    color: "#111216",
                    textTransform: "uppercase",
                    marginBottom: "0.6rem",
                  }}
                >
                  DELIVERABLES:
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  {step.deliverables.map((item) => (
                    <div
                      key={item}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        fontSize: "0.78rem",
                        color: "#111216",
                      }}
                    >
                      <span style={{ color: "#3B66FF" }}>•</span>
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
          .process-scroller-container {
            position: relative;
            height: 650vh;
          }
          .process-desktop-wrapper {
            position: sticky;
            top: 0;
            height: 100vh;
            display: flex;
            align-items: center;
          }
          .process-mobile-wrapper {
            display: none;
          }
        }
        @media (max-width: 900px) {
          .process-scroller-container {
            height: auto;
          }
          .process-desktop-wrapper {
            display: none;
          }
          .process-mobile-wrapper {
            display: block;
          }
        }
      `}</style>
    </div>
  );
}
