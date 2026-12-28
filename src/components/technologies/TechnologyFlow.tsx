import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TECHNOLOGY_FLOW_STEPS } from "../../data/technologies";

gsap.registerPlugin(ScrollTrigger);

export default function TechnologyFlow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top 75%",
        end: "bottom 40%",
        scrub: 0.3,
        onUpdate: (self) => {
          const idx = Math.min(
            TECHNOLOGY_FLOW_STEPS.length - 1,
            Math.floor(self.progress * TECHNOLOGY_FLOW_STEPS.length)
          );
          setActiveStep(idx);
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      style={{
        background: "#F6EFE2",
        borderTop: "1px solid #E2E5EA",
        borderBottom: "1px solid #E2E5EA",
        padding: "clamp(5rem, 10vh, 8.5rem) clamp(1.5rem, 5vw, 5.5rem)",
      }}
    >
      <div style={{ maxWidth: "1000px", margin: "0 auto", boxSizing: "border-box" }}>
        {/* Section Header */}
        <div style={{ textAlign: "center", marginBottom: "clamp(3.5rem, 7vh, 5.5rem)" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.25rem" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#BE6C11" }} />
            <span
              style={{
                fontSize: "0.62rem",
                fontWeight: 800,
                letterSpacing: "0.22em",
                color: "#BE6C11",
                textTransform: "uppercase",
              }}
            >
              CONTINUOUS PIPELINE
            </span>
          </div>

          <h2
            style={{
              fontSize: "clamp(2.4rem, 5.2vw, 4.4rem)",
              fontWeight: 900,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: "#1F3123",
              textTransform: "uppercase",
              margin: "0 0 1.25rem 0",
            }}
          >
            THE TRANSFORMATION<br />
            FLOW.
          </h2>

          <p style={{ fontSize: "0.95rem", lineHeight: 1.6, color: "#445648", maxWidth: "540px", margin: "0 auto" }}>
            From raw concept to scaled digital reality: how architectural layers sequence during modern software development.
          </p>
        </div>

        {/* Vertical Flow Sequence */}
        <div style={{ position: "relative", paddingLeft: "clamp(2rem, 5vw, 4rem)" }}>
          {/* Background vertical line */}
          <div
            style={{
              position: "absolute",
              left: "14px",
              top: "16px",
              bottom: "20px",
              width: "2px",
              background: "#E2E5EA",
            }}
          />

          {/* Active progress fill line */}
          <div
            style={{
              position: "absolute",
              left: "14px",
              top: "16px",
              width: "2px",
              height: `${(activeStep / (TECHNOLOGY_FLOW_STEPS.length - 1)) * 100}%`,
              background: "linear-gradient(to bottom, #BE6C11, #9E7B4F)",
              transition: "height 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: "2.25rem" }}>
            {TECHNOLOGY_FLOW_STEPS.map((step, idx) => {
              const isCurrent = activeStep === idx;
              const isPassed = activeStep >= idx;

              return (
                <div
                  key={step.step}
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "1.5rem",
                    transition: "transform 0.25s ease",
                  }}
                >
                  {/* Point node */}
                  <div
                    style={{
                      position: "absolute",
                      left: "-clamp(2rem, 5vw, 4rem)",
                      top: "4px",
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                      background: "#FBF7EF",
                      border: `2px solid ${isCurrent ? "#BE6C11" : isPassed ? "#9E7B4F" : "#E2E5EA"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: isCurrent ? "0 0 14px rgba(190, 108, 17, 0.45)" : "none",
                      transition: "all 0.3s ease",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.58rem",
                        fontWeight: 800,
                        color: isCurrent ? "#BE6C11" : "#4A5B4D",
                      }}
                    >
                      {step.step}
                    </span>
                  </div>

                  {/* Step content card */}
                  <div
                    style={{
                      background: isCurrent ? "#FBF7EF" : "rgba(251, 247, 239, 0.6)",
                      border: `1px solid ${isCurrent ? "#BE6C11" : "#E2E5EA"}`,
                      borderRadius: "3px",
                      padding: "1.25rem 1.75rem",
                      width: "100%",
                      boxShadow: isCurrent ? "0 4px 18px rgba(31, 49, 35, 0.04)" : "none",
                      transition: "all 0.25s ease",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                      <h3
                        style={{
                          fontSize: "clamp(1.1rem, 1.8vw, 1.35rem)",
                          fontWeight: 800,
                          letterSpacing: "-0.01em",
                          color: isCurrent ? "#1F3123" : "#4A4F5B",
                          textTransform: "uppercase",
                          margin: 0,
                        }}
                      >
                        {step.name}
                      </h3>

                      <span
                        style={{
                          fontSize: "0.55rem",
                          fontWeight: 700,
                          letterSpacing: "0.14em",
                          color: isCurrent ? "#BE6C11" : "#4A5B4D",
                          textTransform: "uppercase",
                        }}
                      >
                        STAGE 0{idx + 1}
                      </span>
                    </div>

                    <p
                      style={{
                        fontSize: "0.82rem",
                        lineHeight: 1.5,
                        color: "#445648",
                        margin: "0.4rem 0 0 0",
                      }}
                    >
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
