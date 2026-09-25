import { useRouter } from "../../router";
import MagneticButton from "../ui/MagneticButton";

export default function ProcessCTA() {
  const { navigate } = useRouter();

  return (
    <section
      style={{
        position: "relative",
        padding: "clamp(6.5rem, 15vh, 10.5rem) clamp(1.5rem, 5vw, 5.5rem)",
        maxWidth: "1400px",
        margin: "0 auto",
        textAlign: "center",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {/* Very Subtle Background Constellation Lines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          opacity: 0.35,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="600" height="300" viewBox="0 0 600 300" style={{ overflow: "visible" }}>
          <line x1="80" y1="150" x2="200" y2="80" stroke="#3B66FF" strokeWidth="0.8" strokeDasharray="3 3" />
          <line x1="200" y1="80" x2="350" y2="120" stroke="#8B5CF6" strokeWidth="0.8" strokeDasharray="3 3" />
          <line x1="350" y1="120" x2="520" y2="170" stroke="#3B66FF" strokeWidth="0.8" strokeDasharray="3 3" />
          <circle cx="80" cy="150" r="3" fill="#3B66FF" />
          <circle cx="200" cy="80" r="3.5" fill="#8B5CF6" />
          <circle cx="350" cy="120" r="4" fill="#3B66FF" />
          <circle cx="520" cy="170" r="3" fill="#8B5CF6" />
        </svg>
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Small Category Pill */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.6rem",
            marginBottom: "1.75rem",
          }}
        >
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#3B66FF" }} />
          <span
            style={{
              fontSize: "0.62rem",
              fontWeight: 800,
              letterSpacing: "0.22em",
              color: "#3B66FF",
              textTransform: "uppercase",
            }}
          >
            START THE JOURNEY
          </span>
        </div>

        {/* Heading */}
        <h2
          style={{
            fontSize: "clamp(2.9rem, 7vw, 6.2rem)",
            fontWeight: 900,
            lineHeight: 0.98,
            letterSpacing: "-0.035em",
            color: "#111216",
            textTransform: "uppercase",
            margin: "0 auto 2rem auto",
            maxWidth: "850px",
          }}
        >
          YOUR IDEA<br />
          COULD BE<br />
          NEXT.
        </h2>

        {/* Supporting text */}
        <p
          style={{
            fontSize: "clamp(1.05rem, 1.6vw, 1.25rem)",
            lineHeight: 1.6,
            color: "#646A76",
            maxWidth: "520px",
            margin: "0 auto 3rem auto",
          }}
        >
          Tell us what you&apos;re building.
          <br />
          We&apos;ll help you find the right path from idea to launch.
        </p>

        {/* Buttons */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "1.25rem",
            flexWrap: "wrap",
          }}
        >
          <MagneticButton
            primary
            onClick={() => {
              window.location.href = "mailto:hello@newstars.studio";
            }}
            icon={<span>→</span>}
          >
            START A PROJECT
          </MagneticButton>

          <MagneticButton
            onClick={() => {
              navigate("/work");
            }}
            icon={<span>→</span>}
          >
            EXPLORE OUR WORK
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
