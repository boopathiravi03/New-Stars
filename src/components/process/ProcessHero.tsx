import { useState, useEffect } from "react";
import MagneticButton from "../ui/MagneticButton";
import ProcessScene from "./ProcessScene";
import { useRouter } from "../../router";

export default function ProcessHero() {
  const { navigate } = useRouter();
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <section
      style={{
        padding: "clamp(8rem, 14vh, 10.5rem) clamp(1.5rem, 5vw, 5.5rem) clamp(3.5rem, 7vh, 5rem)",
        maxWidth: "1400px",
        margin: "0 auto",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.05fr 1fr",
          gap: "clamp(2.5rem, 5vw, 5rem)",
          alignItems: "center",
        }}
        className="process-hero-grid"
      >
        {/* Left Column: Editorial Typography & CTAs */}
        <div>
          {/* Label */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.75rem" }}>
            <span
              style={{
                fontSize: "0.62rem",
                fontWeight: 800,
                letterSpacing: "0.22em",
                color: "#BE6C11",
                textTransform: "uppercase",
              }}
            >
              HOW WE BUILD
            </span>
            <span style={{ height: "1px", width: "40px", background: "#BE6C11", opacity: 0.4 }} />
            <span
              style={{
                fontSize: "0.58rem",
                fontWeight: 600,
                letterSpacing: "0.14em",
                color: "#4A5B4D",
                textTransform: "uppercase",
              }}
            >
              PRODUCT DEVELOPMENT JOURNEY
            </span>
          </div>

          {/* Main Heading */}
          <h1
            style={{
              fontSize: "clamp(3.1rem, 7.2vw, 6.4rem)",
              fontWeight: 900,
              lineHeight: 0.96,
              letterSpacing: "-0.04em",
              color: "#1F3123",
              textTransform: "uppercase",
              margin: "0 0 2rem 0",
            }}
          >
            FROM IDEA<br />
            TO IMPACT.
          </h1>

          {/* Supporting Text */}
          <p
            style={{
              fontSize: "clamp(1.05rem, 1.8vw, 1.28rem)",
              fontWeight: 500,
              lineHeight: 1.55,
              color: "#1F3123",
              maxWidth: "580px",
              margin: "0 0 1rem 0",
            }}
          >
            A structured product-development process designed to turn ambitious ideas into useful, scalable technology.
          </p>

          {/* Small Supporting Statement */}
          <div
            style={{
              fontSize: "0.68rem",
              fontWeight: 700,
              letterSpacing: "0.16em",
              color: "#4A5B4D",
              textTransform: "uppercase",
              marginBottom: "2.5rem",
            }}
          >
            Strategy. Design. Engineering. Launch. Growth.
          </div>

          {/* CTA */}
          <div>
            <MagneticButton
              primary
              onClick={() => navigate("/contact")}
              icon={<span>→</span>}
            >
              START A PROJECT
            </MagneticButton>
          </div>
        </div>

        {/* Right Column: Hero Visual — Glowing Central 3D Star */}
        <div style={{ height: "460px", width: "100%" }}>
          <ProcessScene activeStageIndex={0} reducedMotion={reducedMotion} />
        </div>
      </div>

      <style>{`
        @media (max-width: 960px) {
          .process-hero-grid {
            grid-template-columns: 1fr !important;
            gap: 3rem !important;
          }
        }
      `}</style>
    </section>
  );
}
