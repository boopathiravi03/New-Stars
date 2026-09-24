import Navbar from "../components/layout/Navbar";
import IndustriesSection from "../components/sections/IndustriesSection";
import TechnologyEcosystemSection from "../components/sections/TechnologyEcosystemSection";
import SolutionCtaSection from "../components/sections/SolutionCtaSection";

export default function Industries() {
  return (
    <>
      <Navbar />
      <main style={{ background: "#FFFFFF", color: "#111216", minHeight: "100vh" }}>
        <div style={{ paddingTop: "2rem" }}>
          <IndustriesSection />
          <TechnologyEcosystemSection />
        </div>
        <SolutionCtaSection />
      </main>
    </>
  );
}
