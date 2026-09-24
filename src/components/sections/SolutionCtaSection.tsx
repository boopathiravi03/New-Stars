import { ArrowRight } from "lucide-react";
import MagneticButton from "../ui/MagneticButton";

export default function SolutionCtaSection() {
  return (
    <section
      style={{
        background: "#FFFFFF",
        padding: "clamp(6rem, 12vh, 10rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
        borderTop: "1px solid #E4E7EC",
        textAlign: "center",
      }}
      aria-label="Solution Consultation CTA"
    >
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <p
          style={{
            fontSize: "0.6rem",
            fontWeight: 700,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#3B66FF",
            marginBottom: "1rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <span style={{ display: "inline-block", width: "18px", height: "1px", background: "#3B66FF" }} />
          Get In Touch
          <span style={{ display: "inline-block", width: "18px", height: "1px", background: "#3B66FF" }} />
        </p>

        <h2
          style={{
            fontSize: "clamp(2.5rem, 6.5vw, 5.5rem)",
            fontWeight: 900,
            letterSpacing: "-0.035em",
            lineHeight: 0.93,
            color: "#111216",
            textTransform: "uppercase",
            margin: "0 0 1.5rem",
          }}
        >
          NOT SURE<br />
          WHERE TO START?
        </h2>

        <p
          style={{
            fontSize: "clamp(0.95rem, 1.3vw, 1.15rem)",
            lineHeight: 1.65,
            color: "#5F6470",
            maxWidth: "520px",
            margin: "0 auto clamp(2.5rem, 4vh, 3.5rem)",
          }}
        >
          Tell us what you&apos;re trying to build or improve. We&apos;ll help map the technology path and define the architectural requirements.
        </p>

        {/* Buttons */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <MagneticButton
            primary
            icon={<ArrowRight size={14} strokeWidth={2.4} />}
            onClick={() => {
              window.location.href = "mailto:hello@newstars.studio";
            }}
          >
            START A PROJECT
          </MagneticButton>

          <MagneticButton
            onClick={() => {
              window.location.href = "mailto:hello@newstars.studio?subject=Consultation%20Inquiry";
            }}
          >
            TALK TO NEW STARS →
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
