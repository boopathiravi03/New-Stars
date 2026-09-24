import Navbar from "../components/layout/Navbar";
import Hero from "../components/hero/Hero";
import WhatWeBuild from "../components/sections/WhatWeBuild";
import IdeaToImpact from "../components/sections/IdeaToImpact";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <WhatWeBuild />
        <IdeaToImpact />

        {/* Placeholder for Next Phase Section */}
        <section
          style={{
            padding: "clamp(6rem, 10vh, 8rem) clamp(1.5rem, 5vw, 5.5rem)",
            background: "#FFFFFF",
            borderTop: "1px solid #E4E7EC",
            textAlign: "center",
          }}
          aria-label="Next phase preview"
        >
          <div style={{ maxWidth: "800px", margin: "0 auto" }}>
            <p
              style={{
                fontSize: "0.6rem",
                fontWeight: 700,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#3B66FF",
                marginBottom: "0.75rem",
              }}
            >
              Building What&apos;s Next
            </p>
            <h2
              style={{
                fontSize: "clamp(1.75rem, 3.5vw, 2.75rem)",
                fontWeight: 900,
                letterSpacing: "-0.025em",
                color: "#111216",
                margin: "0 0 1rem",
                textTransform: "uppercase",
              }}
            >
              Architected For Scale.
            </h2>
            <p
              style={{
                fontSize: "clamp(0.85rem, 1.1vw, 0.95rem)",
                lineHeight: 1.6,
                color: "#5F6470",
                margin: 0,
              }}
            >
              Transforming ambitious product ideas into enduring, intelligent digital infrastructure.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
