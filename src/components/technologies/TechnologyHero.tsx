import { useState, useEffect } from "react";
import MagneticButton from "../ui/MagneticButton";
import TechnologyUniverse from "./TechnologyUniverse";
import { useRouter } from "../../router";

export default function TechnologyHero() {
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
        padding: "clamp(8rem, 14vh, 10.5rem) clamp(1.5rem, 5vw, 5.5rem) clamp(4rem, 8vh, 6rem)",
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
        className="tech-hero-grid"
      >
        {/* Left Column: Typography & CTAs */}
        <div>
          {/* Small Category Pill */}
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
              TECHNOLOGY
            </span>
            <span style={{ height: "1px", width: "42px", background: "#BE6C11", opacity: 0.4 }} />
            <span
              style={{
                fontSize: "0.58rem",
                fontWeight: 600,
                letterSpacing: "0.14em",
                color: "#4A5B4D",
                textTransform: "uppercase",
              }}
            >
              ENGINEERING FOUNDATION
            </span>
          </div>

          {/* Main Large Editorial Heading */}
          <h1
            style={{
              fontSize: "clamp(2.9rem, 6.2vw, 5.8rem)",
              fontWeight: 900,
              lineHeight: 0.98,
              letterSpacing: "-0.04em",
              color: "#1F3123",
              textTransform: "uppercase",
              margin: "0 0 2rem 0",
            }}
          >
            THE STACK<br />
            BEHIND<br />
            THE PRODUCT.
          </h1>

          {/* Supporting Text */}
          <p
            style={{
              fontSize: "clamp(1.05rem, 1.8vw, 1.3rem)",
              fontWeight: 500,
              lineHeight: 1.5,
              color: "#1F3123",
              maxWidth: "580px",
              margin: "0 0 1rem 0",
            }}
          >
            We choose technologies around the product, not the other way around.
          </p>

          <p
            style={{
              fontSize: "clamp(0.92rem, 1.3vw, 1.05rem)",
              fontWeight: 400,
              lineHeight: 1.6,
              color: "#445648",
              maxWidth: "580px",
              margin: "0 0 2.5rem 0",
            }}
          >
            From modern web platforms to AI systems, mobile applications and cloud infrastructure, we combine the right technologies for each challenge.
          </p>

          {/* CTA Button */}
          <div>
            <MagneticButton
              primary
              onClick={() => navigate("/contact")}
              icon={<span>→</span>}
            >
              TALK ABOUT YOUR PROJECT
            </MagneticButton>
          </div>
        </div>

        {/* Right Column: 3D Technology Constellation */}
        <div style={{ height: "480px", width: "100%" }}>
          <TechnologyUniverse reducedMotion={reducedMotion} />
        </div>
      </div>

      <style>{`
        @media (max-width: 960px) {
          .tech-hero-grid {
            grid-template-columns: 1fr !important;
            gap: 3rem !important;
          }
        }
      `}</style>
    </section>
  );
}
