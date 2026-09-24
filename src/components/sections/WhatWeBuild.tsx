import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const CAPABILITIES = [
  {
    number: "01",
    title: "AI PRODUCTS",
    description: "Intelligent products powered by modern AI.",
    tag: "LLMs · Intelligent Agents · Workflows",
  },
  {
    number: "02",
    title: "WEB APPLICATIONS",
    description: "Scalable digital experiences and platforms.",
    tag: "Next.js · TypeScript · Cloud",
  },
  {
    number: "03",
    title: "MOBILE PRODUCTS",
    description: "Native and cross-platform mobile applications.",
    tag: "iOS · Android · React Native",
  },
  {
    number: "04",
    title: "SAAS PLATFORMS",
    description: "Cloud products designed for recurring growth.",
    tag: "Multi-Tenant · Billing · APIs",
  },
  {
    number: "05",
    title: "DIGITAL AUTOMATION",
    description: "Intelligent workflows that reduce repetitive work.",
    tag: "Pipelines · Integrations · Systems",
  },
  {
    number: "06",
    title: "CUSTOM SOFTWARE",
    description: "Technology built around specific business needs.",
    tag: "Bespoke · Enterprise Architecture",
  },
];

interface CapabilityRowProps {
  number: string;
  title: string;
  description: string;
  tag: string;
  isFirst: boolean;
}

function CapabilityRow({ number, title, description, tag, isFirst }: CapabilityRowProps) {
  const rowRef = useRef<HTMLLIElement>(null);

  return (
    <li
      ref={rowRef}
      className="cap-row"
      style={{
        borderTop: isFirst ? "1px solid #E4E7EC" : undefined,
        borderBottom: "1px solid #E4E7EC",
        padding: "clamp(2rem, 3.8vh, 2.75rem) 0",
        display: "grid",
        gridTemplateColumns: "clamp(3.5rem, 6vw, 5rem) 1fr auto",
        alignItems: "center",
        gap: "clamp(1.5rem, 3vw, 3rem)",
        cursor: "default",
        transition: "background 0.3s ease, padding 0.3s ease",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.background = "#FFFFFF";
        el.style.paddingLeft = "1.5rem";
        el.style.paddingRight = "1.5rem";
        const num = el.querySelector(".cap-num") as HTMLElement;
        const ttl = el.querySelector(".cap-title") as HTMLElement;
        const desc = el.querySelector(".cap-desc") as HTMLElement;
        const line = el.querySelector(".cap-arrow-line") as HTMLElement;
        const arrow = el.querySelector(".cap-arrow-head") as HTMLElement;
        if (num) {
          num.style.transform = "translateX(6px)";
          num.style.color = "#3B66FF";
        }
        if (ttl) {
          ttl.style.color = "#111216";
          ttl.style.letterSpacing = "0.02em";
        }
        if (desc) {
          desc.style.color = "#111216";
          desc.style.opacity = "1";
        }
        if (line) {
          line.style.width = "70px";
          line.style.borderColor = "#3B66FF";
        }
        if (arrow) {
          arrow.style.color = "#3B66FF";
          arrow.style.transform = "translateX(4px)";
        }
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.background = "transparent";
        el.style.paddingLeft = "0";
        el.style.paddingRight = "0";
        const num = el.querySelector(".cap-num") as HTMLElement;
        const ttl = el.querySelector(".cap-title") as HTMLElement;
        const desc = el.querySelector(".cap-desc") as HTMLElement;
        const line = el.querySelector(".cap-arrow-line") as HTMLElement;
        const arrow = el.querySelector(".cap-arrow-head") as HTMLElement;
        if (num) {
          num.style.transform = "translateX(0)";
          num.style.color = "#8A909B";
        }
        if (ttl) {
          ttl.style.color = "#111216";
          ttl.style.letterSpacing = "-0.02em";
        }
        if (desc) {
          desc.style.color = "#5F6470";
          desc.style.opacity = "0.85";
        }
        if (line) {
          line.style.width = "24px";
          line.style.borderColor = "#E4E7EC";
        }
        if (arrow) {
          arrow.style.color = "#8A909B";
          arrow.style.transform = "translateX(0)";
        }
      }}
    >
      {/* 01 Number */}
      <span
        className="cap-num"
        style={{
          fontSize: "0.75rem",
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: "#8A909B",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), color 0.3s ease",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {number}
      </span>

      {/* Title & Description */}
      <div>
        <h3
          className="cap-title"
          style={{
            fontSize: "clamp(1.3rem, 2.8vw, 2.1rem)",
            fontWeight: 900,
            letterSpacing: "-0.02em",
            color: "#111216",
            margin: "0 0 0.45rem",
            textTransform: "uppercase",
            transition: "letter-spacing 0.3s ease, color 0.3s ease",
          }}
        >
          {title}
        </h3>

        <p
          className="cap-desc"
          style={{
            fontSize: "clamp(0.85rem, 1.2vw, 1.02rem)",
            lineHeight: 1.6,
            color: "#5F6470",
            margin: "0 0 0.5rem",
            maxWidth: "540px",
            opacity: 0.85,
            transition: "opacity 0.3s ease, color 0.3s ease",
          }}
        >
          {description}
        </p>

        <span
          style={{
            fontSize: "0.58rem",
            fontWeight: 600,
            letterSpacing: "0.14em",
            color: "#8A909B",
            textTransform: "uppercase",
          }}
        >
          {tag}
        </span>
      </div>

      {/* Right-side subtle animated representation line: ───────────────> */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "2px",
          userSelect: "none",
        }}
        className="cap-indicator"
      >
        <span
          className="cap-arrow-line"
          style={{
            display: "inline-block",
            width: "24px",
            height: "1px",
            background: "#E4E7EC",
            transition: "width 0.4s cubic-bezier(0.16, 1, 0.3, 1), background 0.3s ease",
          }}
        />
        <span
          className="cap-arrow-head"
          style={{
            display: "inline-flex",
            alignItems: "center",
            color: "#8A909B",
            transition: "color 0.3s ease, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <ArrowRight size={16} strokeWidth={2} />
        </span>
      </div>
    </li>
  );
}

export default function WhatWeBuild() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const rows = listRef.current?.querySelectorAll(".cap-row");
      if (rows && rows.length > 0) {
        gsap.fromTo(
          rows,
          {
            opacity: 0,
            y: 36,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: listRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="what-we-build"
      style={{
        background: "#F7F8FA",
        padding: "clamp(6rem, 12vh, 10rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
      }}
      aria-label="What we build"
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Section Header */}
        <div style={{ marginBottom: "clamp(3.5rem, 7vh, 5.5rem)" }}>
          <p
            style={{
              fontSize: "0.6rem",
              fontWeight: 700,
              letterSpacing: "0.24em",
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
              fontSize: "clamp(2.5rem, 6.5vw, 5.5rem)",
              fontWeight: 900,
              letterSpacing: "-0.035em",
              lineHeight: 0.93,
              color: "#111216",
              textTransform: "uppercase",
              margin: "0 0 clamp(1rem, 2.5vh, 1.5rem)",
            }}
          >
            WHAT<br />
            WE<br />
            BUILD.
          </h2>

          <p
            style={{
              fontSize: "clamp(0.95rem, 1.35vw, 1.12rem)",
              lineHeight: 1.65,
              color: "#5F6470",
              maxWidth: "480px",
              margin: 0,
            }}
          >
            Digital products designed to move ambitious ideas from possibility to production.
          </p>
        </div>

        {/* Editorial Capability Rows */}
        <ul
          ref={listRef}
          role="list"
          style={{ listStyle: "none", margin: 0, padding: 0 }}
        >
          {CAPABILITIES.map((cap, i) => (
            <CapabilityRow
              key={cap.number}
              number={cap.number}
              title={cap.title}
              description={cap.description}
              tag={cap.tag}
              isFirst={i === 0}
            />
          ))}
        </ul>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .cap-indicator {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}
