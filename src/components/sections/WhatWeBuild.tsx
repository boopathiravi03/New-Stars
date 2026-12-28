import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useRouter } from "../../router";
import RevealBlock from "../ui/RevealBlock";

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
  index: number;
  onActivate: () => void;
}

function CapabilityRow({ number, title, description, tag, isFirst, index, onActivate }: CapabilityRowProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.li
      className="cap-row"
      role="button"
      tabIndex={0}
      aria-label={`Explore ${title}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
      onClick={onActivate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onActivate();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderTop: isFirst ? "1px solid #DECDB0" : undefined,
        borderBottom: "1px solid #DECDB0",
        padding: hovered
          ? "clamp(1.75rem, 3.2vh, 2.35rem) 1.5rem"
          : "clamp(1.75rem, 3.2vh, 2.35rem) 0",
        background: hovered ? "#FBF7EF" : "transparent",
        display: "grid",
        gridTemplateColumns: "clamp(3rem, 5vw, 4.5rem) minmax(0, 1fr) auto",
        alignItems: "center",
        gap: "clamp(1.25rem, 3vw, 3rem)",
        cursor: "pointer",
        transition: "background 0.28s ease, padding 0.28s ease",
        position: "relative",
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      {/* 01 Number */}
      <span
        className="cap-num"
        style={{
          fontSize: "0.75rem",
          fontWeight: 700,
          letterSpacing: "0.14em",
          color: hovered ? "#BE6C11" : "#6B7465",
          transform: hovered ? "translateX(6px)" : "translateX(0)",
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), color 0.3s ease",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {number}
      </span>

      {/* Title & Description */}
      <div style={{ minWidth: 0 }}>
        <h3
          className="cap-title"
          style={{
            fontSize: "clamp(1.3rem, 2.8vw, 2.1rem)",
            fontWeight: 900,
            letterSpacing: hovered ? "0.015em" : "-0.02em",
            color: "#1F3123",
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
            color: "#445648",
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
            color: "#6B7465",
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
            width: hovered ? "68px" : "24px",
            height: "1.5px",
            background: hovered ? "#BE6C11" : "#DECDB0",
            transition: "width 0.35s cubic-bezier(0.16, 1, 0.3, 1), background 0.25s ease",
          }}
        />
        <span
          className="cap-arrow-head"
          style={{
            display: "inline-flex",
            alignItems: "center",
            color: hovered ? "#BE6C11" : "#6B7465",
            transform: hovered ? "translateX(4px)" : "translateX(0)",
            transition: "color 0.25s ease, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <ArrowRight size={16} strokeWidth={2.2} />
        </span>
      </div>
    </motion.li>
  );
}

export default function WhatWeBuild() {
  const { navigate } = useRouter();

  return (
    <section
      id="what-we-build"
      style={{
        background: "#F6EFE2",
        padding: "clamp(4rem, 8vh, 5.75rem) clamp(1.5rem, 5vw, 5.5rem)",
        position: "relative",
        overflowX: "clip",
      }}
      aria-label="What we build"
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {/* Section Header */}
        <div style={{ marginBottom: "clamp(2.5rem, 5vh, 3.75rem)" }}>
          <RevealBlock>
            <p
              style={{
                fontSize: "0.6rem",
                fontWeight: 700,
                letterSpacing: "0.24em",
                textTransform: "uppercase",
                color: "#BE6C11",
                marginBottom: "1rem",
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
                  background: "#BE6C11",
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
                color: "#1F3123",
                textTransform: "uppercase",
                margin: "0 0 clamp(1rem, 2.5vh, 1.5rem)",
              }}
            >
              WHAT<br />
              WE<br />
              BUILD.
            </h2>
          </RevealBlock>

          <p
            style={{
              fontSize: "clamp(0.95rem, 1.35vw, 1.12rem)",
              lineHeight: 1.65,
              color: "#445648",
              maxWidth: "480px",
              margin: 0,
            }}
          >
            Digital products designed to move ambitious ideas from possibility to production.
          </p>
        </div>

        {/* Editorial Capability Rows */}
        <ul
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
              index={i}
              onActivate={() => navigate("/solutions")}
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
