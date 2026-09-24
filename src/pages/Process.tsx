import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "../components/layout/Navbar";
import ProcessHero from "../components/process/ProcessHero";
import ProcessScroller from "../components/process/ProcessScroller";
import ProcessPrinciples from "../components/process/ProcessPrinciples";
import ProcessDeliverables from "../components/process/ProcessDeliverables";
import ProcessCTA from "../components/process/ProcessCTA";

gsap.registerPlugin(ScrollTrigger);

export default function Process() {
  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Navbar />
      <main style={{ background: "#FFFFFF", color: "#111216", minHeight: "100vh" }}>
        {/* Hero */}
        <ProcessHero />

        {/* 7-Stage Main Scroll Experience */}
        <div id="process">
          <ProcessScroller />
        </div>

        {/* Deliverables: Tangible outputs flow */}
        <ProcessDeliverables />

        {/* How We Work: 6 Core Principles */}
        <ProcessPrinciples />

        {/* Final Whitespace CTA */}
        <ProcessCTA />
      </main>
    </>
  );
}
