import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import TechnologyHero from "../components/technologies/TechnologyHero";
import TechnologyCategorySelector from "../components/technologies/TechnologyCategorySelector";
import TechnologyMatrix from "../components/technologies/TechnologyMatrix";
import ProjectTechnologyMap from "../components/technologies/ProjectTechnologyMap";
import TechnologyFlow from "../components/technologies/TechnologyFlow";
import ArchitectureDiagram from "../components/technologies/ArchitectureDiagram";
import TechnologyPrinciples from "../components/technologies/TechnologyPrinciples";
import TechnologyCTA from "../components/technologies/TechnologyCTA";

gsap.registerPlugin(ScrollTrigger);

export default function Technologies() {
  useEffect(() => {
    document.title = "New Stars | Technology Stack & Software Engineering";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        "Explore the technology stack New Stars uses to design, build and scale modern web, mobile, AI and software products."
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
        {/* Section 1: Hero + 3D Technology Universe */}
        <TechnologyHero />

        {/* Section 2: Interactive 8-Category Selector */}
        <TechnologyCategorySelector />

        {/* Section 3: Technology Matrix Table */}
        <TechnologyMatrix />

        {/* Section 4: Projects in Context */}
        <ProjectTechnologyMap />

        {/* Section 5: The Transformation Pipeline Flow */}
        <TechnologyFlow />

        {/* Section 6: Interactive Architecture Diagram */}
        <ArchitectureDiagram />

        {/* Section 7: Engineering Philosophy / Principles */}
        <TechnologyPrinciples />

        {/* Section 8: Final Whitespace CTA */}
        <TechnologyCTA />
      </main>
      <Footer />
    </>
  );
}
