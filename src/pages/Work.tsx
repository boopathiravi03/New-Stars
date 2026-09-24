import Navbar from "../components/layout/Navbar";
import SelectedWork from "../components/sections/SelectedWork";
import CtaSection from "../components/sections/CtaSection";

export default function Work() {
  return (
    <>
      <Navbar />
      <main style={{ background: "#FFFFFF", color: "#111216", minHeight: "100vh" }}>
        {/* Work Portfolio Section */}
        <div style={{ paddingTop: "2rem" }}>
          <SelectedWork />
        </div>

        {/* Closing CTA */}
        <CtaSection />
      </main>
    </>
  );
}
