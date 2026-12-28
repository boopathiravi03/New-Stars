import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import ProcessHero from "../components/process/ProcessHero";
import ProcessScroller from "../components/process/ProcessScroller";
import ProcessCTA from "../components/process/ProcessCTA";

gsap.registerPlugin(ScrollTrigger);

export default function Process() {
  useEffect(() => {
    document.title = "New Stars | Our Process";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        "Discover how New Stars turns ideas into scalable digital products through strategy, design, engineering, testing and continuous improvement."
      );
    }
    window.scrollTo(0, 0);
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Navbar />
      <main style={{ background: "#FBF7EF", color: "#1F3123", minHeight: "100vh" }}>
        {/* Process Hero with Central 3D Star */}
        <ProcessHero />

        {/* 3-Column Desktop Sticky Process Journey / Mobile Flow */}
        <div id="process">
          <ProcessScroller />
        </div>

        {/* Final Whitespace CTA with Background Constellation */}
        <ProcessCTA />
      </main>
      <Footer />
    </>
  );
}
