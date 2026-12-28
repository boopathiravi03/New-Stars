import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import SelectedWork from "../components/sections/SelectedWork";
import CtaSection from "../components/sections/CtaSection";

export default function Work() {
  return (
    <>
      <Navbar />
      <main style={{ background: "#FBF7EF", color: "#1F3123", minHeight: "100vh" }}>
        {/* Work Portfolio Section */}
        <div style={{ paddingTop: "2rem" }}>
          <SelectedWork />
        </div>

        {/* Closing CTA */}
        <CtaSection />
      </main>
      <Footer />
    </>
  );
}
