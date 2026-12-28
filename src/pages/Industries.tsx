import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import IndustriesSection from "../components/sections/IndustriesSection";
import TechnologyEcosystemSection from "../components/sections/TechnologyEcosystemSection";
import SolutionCtaSection from "../components/sections/SolutionCtaSection";

export default function Industries() {
  return (
    <>
      <Navbar />
      <main style={{ background: "#FBF7EF", color: "#1F3123", minHeight: "100vh" }}>
        <div style={{ paddingTop: "2rem" }}>
          <IndustriesSection />
          <TechnologyEcosystemSection />
        </div>
        <SolutionCtaSection />
      </main>
      <Footer />
    </>
  );
}
