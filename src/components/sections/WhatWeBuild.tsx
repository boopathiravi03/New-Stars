import { useEffect } from "react";
import { setupSectionReveal } from "../../animations/scroll";

const CAPS = [
  { n:"01", title:"AI Products",       desc:"Intelligent systems that learn, adapt and automate — built with production-grade infrastructure and real product thinking.", tag:"LLMs · ML · Automation" },
  { n:"02", title:"Web Applications",  desc:"Performant, scalable web products designed for clarity and built for growth. From dashboards to consumer apps.",            tag:"React · Next.js · Full-Stack" },
  { n:"03", title:"Mobile Products",   desc:"Cross-platform mobile applications that feel native. Thoughtful UX, smooth performance, built for the long run.",            tag:"iOS · Android · RN" },
  { n:"04", title:"SaaS Platforms",    desc:"End-to-end SaaS infrastructure: multi-tenant architecture, billing, onboarding, and growth-ready foundations.",             tag:"Platforms · APIs · B2B" },
  { n:"05", title:"Digital Automation",desc:"Intelligent workflows that replace manual overhead. Process automation, data pipelines, and integration systems.",           tag:"Workflows · Integrations" },
  { n:"06", title:"Custom Software",   desc:"Bespoke digital tools engineered precisely for your business logic, team workflow, and strategic objectives.",               tag:"Bespoke · Enterprise" },
];

function Row({ n, title, desc, tag, isFirst }: { n:string; title:string; desc:string; tag:string; isFirst:boolean }) {
  return (
    <li data-reveal style={{
      borderTop: isFirst ? "1px solid rgba(245,247,250,0.07)" : undefined,
      borderBottom: "1px solid rgba(245,247,250,0.07)",
      padding: "clamp(1.5rem,3vh,2.25rem) 0",
      display: "grid",
      gridTemplateColumns: "3.5rem 1fr",
      gap: "1.5rem",
      cursor: "default",
      transition: "background 0.25s ease",
    }}
    onMouseEnter={(e) => {
      const el = e.currentTarget;
      el.style.background = "rgba(245,247,250,0.018)";
      const num = el.querySelector(".cap-n") as HTMLElement;
      const ttl = el.querySelector(".cap-t") as HTMLElement;
      const ln  = el.querySelector(".cap-l") as HTMLElement;
      if (num) num.style.color = "rgba(160,184,255,0.7)";
      if (ttl) ttl.style.color = "#F5F7FA";
      if (ln)  ln.style.width  = "100%";
    }}
    onMouseLeave={(e) => {
      const el = e.currentTarget;
      el.style.background = "transparent";
      const num = el.querySelector(".cap-n") as HTMLElement;
      const ttl = el.querySelector(".cap-t") as HTMLElement;
      const ln  = el.querySelector(".cap-l") as HTMLElement;
      if (num) num.style.color = "rgba(245,247,250,0.18)";
      if (ttl) ttl.style.color = "rgba(245,247,250,0.85)";
      if (ln)  ln.style.width  = "0%";
    }}>
      <span className="cap-n" style={{ fontSize:"0.65rem", fontWeight:600, letterSpacing:"0.1em",
        color:"rgba(245,247,250,0.18)", paddingTop:"0.35rem", transition:"color 0.25s" }}>
        {n}
      </span>
      <div>
        <div style={{ height:"1px", background:"rgba(160,184,255,0.15)", marginBottom:"0.85rem", overflow:"hidden" }}>
          <div className="cap-l" style={{ width:"0%", height:"100%",
            background:"rgba(160,184,255,0.55)", transition:"width 0.4s cubic-bezier(0.16,1,0.3,1)" }} />
        </div>
        <h3 className="cap-t" style={{ fontSize:"clamp(1.1rem,2.5vw,1.55rem)", fontWeight:700,
          letterSpacing:"-0.01em", color:"rgba(245,247,250,0.85)", margin:"0 0 0.6rem",
          transition:"color 0.25s" }}>{title}</h3>
        <p style={{ fontSize:"clamp(0.8rem,1.2vw,0.9rem)", lineHeight:1.7,
          color:"rgba(245,247,250,0.38)", margin:"0 0 0.5rem", maxWidth:"480px" }}>{desc}</p>
        <span style={{ fontSize:"0.58rem", fontWeight:500, letterSpacing:"0.1em",
          color:"rgba(245,247,250,0.18)", textTransform:"uppercase" }}>{tag}</span>
      </div>
    </li>
  );
}

export default function WhatWeBuild() {
  useEffect(() => {
    const rm = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return setupSectionReveal(rm);
  }, []);

  return (
    <section id="services" style={{ background:"#05060A",
      padding:"clamp(6rem,12vh,11rem) clamp(1.5rem,5vw,6rem)" }}
      aria-label="What we build">
      <div style={{ maxWidth:"1400px", margin:"0 auto" }}>
        <div data-reveal style={{ marginBottom:"clamp(3.5rem,7vh,6rem)" }}>
          <p style={{ fontSize:"0.6rem", fontWeight:600, letterSpacing:"0.22em",
            textTransform:"uppercase", color:"rgba(160,184,255,0.6)", marginBottom:"1.25rem",
            display:"flex", alignItems:"center", gap:"0.5rem" }}>
            <span style={{ display:"inline-block", width:"20px", height:"1px",
              background:"rgba(160,184,255,0.45)" }} />
            Capabilities
          </p>
          <h2 style={{ fontSize:"clamp(2.5rem,6vw,5.5rem)", fontWeight:900,
            letterSpacing:"-0.025em", lineHeight:0.92, color:"#F5F7FA",
            textTransform:"uppercase", margin:"0 0 clamp(1rem,2.5vh,1.75rem)" }}>
            What We<br />Build.
          </h2>
          <p style={{ fontSize:"clamp(0.9rem,1.4vw,1.05rem)", lineHeight:1.7,
            color:"rgba(245,247,250,0.42)", maxWidth:"480px" }}>
            Digital products designed to move ambitious ideas forward.
          </p>
        </div>
        <ul role="list" style={{ listStyle:"none", margin:0, padding:0 }}>
          {CAPS.map((c, i) => <Row key={c.n} {...c} isFirst={i===0} />)}
        </ul>
      </div>
    </section>
  );
}
