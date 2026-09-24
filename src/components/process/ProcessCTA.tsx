import { useRouter } from "../../router";
import MagneticButton from "../ui/MagneticButton";

export default function ProcessCTA() {
  const { navigate } = useRouter();

  return (
    <section
      style={{
        padding: "clamp(6rem, 14vh, 10rem) clamp(1.5rem, 5vw, 5.5rem)",
        maxWidth: "1400px",
        margin: "0 auto",
        textAlign: "center",
        boxSizing: "border-box",
      }}
    >
      {/* Small Label */}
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
          READY TO BUILD?
        </span>
      </div>

      {/* Large Editorial Heading */}
      <h2
        style={{
          fontSize: "clamp(2.8rem, 6.8vw, 6.2rem)",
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
        THE NEXT ONE.
      </h2>

      {/* Supporting Text */}
      <p
        style={{
          fontSize: "clamp(1rem, 1.6vw, 1.25rem)",
          lineHeight: 1.6,
          color: "#5F6470",
          maxWidth: "540px",
          margin: "0 auto 3rem auto",
        }}
      >
        Let&apos;s turn the first conversation into a clear technology path.
      </p>

      {/* Action Buttons */}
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
    </section>
  );
}
