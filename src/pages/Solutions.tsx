import Navbar from "../components/layout/Navbar";
import SolutionsSection from "../components/sections/SolutionsSection";
import BusinessChallengesSection from "../components/sections/BusinessChallengesSection";
import SolutionCtaSection from "../components/sections/SolutionCtaSection";

export default function Solutions() {
  return (
    <>
      <Navbar />
      <main style={{ background: "#FFFFFF", color: "#111216", minHeight: "100vh" }}>
        <div style={{ paddingTop: "2rem" }}>
          <SolutionsSection />
          <BusinessChallengesSection />
        </div>
        <SolutionCtaSection />
      </main>
    </>
  );
}
