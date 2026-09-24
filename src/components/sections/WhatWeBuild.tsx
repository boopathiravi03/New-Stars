import { useEffect } from "react";
import { setupSectionReveal } from "../../animations/scroll";

const CAPS = [
  { n: "01", title: "AI Products",        desc: "Intelligent systems that learn, adapt and automate — built with production-grade infrastructure and real product thinking.", tag: "LLMs · ML · Automation" },
  { n: "02", title: "Web Applications",   desc: "Performant, scalable web products designed for clarity and built for growth. From dashboards to consumer platforms.",       tag: "React · Next.js · Full-Stack" },
  { n: "03", title: "Mobile Products",    desc: "Cross-platform mobile applications that feel native. Thoughtful UX, smooth performance, engineered for scale.",            tag: "iOS · Android · React Native" },
  { n: "04", title: "SaaS Platforms",     desc: "End-to-end SaaS infrastructure: multi-tenant architecture, billing, onboarding, and growth-ready foundations.",            tag: "Platforms · APIs · B2B" },
  { n: "05", title: "Digital Automation", desc: "Intelligent workflows that replace manual overhead. Process automation, data pipelines, and ecosystem integration.",       tag: "Workflows · Integrations" },
  { n: "06", title: "Custom Software",    desc: "Bespoke digital tools engineered precisely for your business logic, team workflow, and strategic objectives.",              tag: "Bespoke · Enterprise" },
];

function Row({ n, title, desc, tag, isFirst }: { n: string; title: string; desc: string; tag: string; isFirst: boolean }) {
  return (
    <li
      data-reveal
      style={{
        borderTop: isFirst ? "1px solid #E4E7EC" : undefined,
        borderBottom: "1px solid #E4E7EC",
        padding: "clamp(1.75rem, 3.5vh, 2.5rem) 0",
        display: "grid",
        gridTemplateColumns: "3.5rem 1fr",
        gap: "1.5rem",
        cursor: "default",
        transition: "background 0.25s ease, padding 0.25s ease",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.background = "#F7F8FA";
        const num = el.querySelector(".cap-n") as HTMLElement;
        const ttl = el.querySelector(".cap-t") as HTMLElement;
        const ln  = el.querySelector(".cap-l") as HTMLElement;
        if (num) num.style.color = "#3B66FF";
        if (ttl) ttl.style.color = "#111216";
        if (ln)  ln.style.width  = "100%";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.background = "transparent";
        const num = el.querySelector(".cap-n") as HTMLElement;
        const ttl = el.querySelector(".cap-t") as HTMLElement;
        const ln  = el.querySelector(".cap-l") as HTMLElement;
        if (num) num.style.color = "#8A909B";
        if (ttl) ttl.style.color = "#111216";
        if (ln)  ln.style.width  = "0%";
      }}
    >
      <span
        className="cap-n"
        style={{
          fontSize: "0.68rem",
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: "#8A909B",
          paddingTop: "0.35rem",
          transition: "color 0.25s ease",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {n}
      </span>
      <div>
        {/* Subtle expanding indicator line */}
        <div
          style={{
            height: "1px",
            background: "#E4E7EC",
            marginBottom: "0.85rem",
            overflow: "hidden",
          }}
        >
          <div
            className="cap-l"
            style={{
              width: "0%",
              height: "100%",
              background: "#3B66FF",
              transition: "width 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          />
        </div>

        <h3
          className="cap-t"
          style={{
            fontSize: "clamp(1.15rem, 2.5vw, 1.65rem)",
            fontWeight: 800,
            letterSpacing: "-0.015em",
            color: "#111216",
            margin: "0 0 0.6rem",
            transition: "color 0.25s ease",
          }}
        >
          {title}
        </h3>

        <p
          style={{
            fontSize: "clamp(0.85rem, 1.2vw, 0.95rem)",
            lineHeight: 1.65,
            color: "#5F6470",
            margin: "0 0 0.6rem",
            maxWidth: "520px",
          }}
        >
          {desc}
        </p>

        <span
          style={{
            fontSize: "0.58rem",
            fontWeight: 600,
            letterSpacing: "0.12em",
            color: "#8A909B",
            textTransform: "uppercase",
          }}
        >
          {tag}
        </span>
      </div>
    </li>
  );
}

export default function WhatWeBuild() {
  useEffect(() => {
    const rm =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return setupSectionReveal(rm);
  }, []);

  return (
    <section
      id="services"
      style={{
        background: "#FFFFFF",
        padding: "clamp(6rem, 12vh, 10rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
      }}
      aria-label="What we build"
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Section Header */}
        <div data-reveal style={{ marginBottom: "clamp(3.5rem, 7vh, 5.5rem)" }}>
          <p
            style={{
              fontSize: "0.6rem",
              fontWeight: 600,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#3B66FF",
              marginBottom: "1.2rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: "20px",
                height: "1px",
                background: "#3B66FF",
              }}
            />
            Capabilities
          </p>

          <h2
            style={{
              fontSize: "clamp(2.5rem, 6vw, 5.25rem)",
              fontWeight: 900,
              letterSpacing: "-0.03em",
              lineHeight: 0.93,
              color: "#111216",
              textTransform: "uppercase",
              margin: "0 0 clamp(1rem, 2.5vh, 1.5rem)",
            }}
          >
            What We<br />Build.
          </h2>

          <p
            style={{
              fontSize: "clamp(0.95rem, 1.4vw, 1.1rem)",
              lineHeight: 1.65,
              color: "#5F6470",
              maxWidth: "500px",
            }}
          >
            Digital products designed to move ambitious ideas forward.
          </p>
        </div>

        {/* Editorial Capability List */}
        <ul role="list" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {CAPS.map((c, i) => (
            <Row key={c.n} {...c} isFirst={i === 0} />
          ))}
        </ul>
      </div>
    </section>
  );
}
