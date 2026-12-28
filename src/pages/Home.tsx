import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Hero from "../components/hero/Hero";
import WhatWeBuild from "../components/sections/WhatWeBuild";
import Services from "../components/sections/Services";
import SelectedWork from "../components/sections/SelectedWork";
import ProcessPreview from "../components/sections/ProcessPreview";
import WhyNewStars from "../components/sections/WhyNewStars";
import StudioProofSection from "../components/sections/StudioProofSection";
import ComparisonAndFaq from "../components/sections/ComparisonAndFaq";
import CtaSection from "../components/sections/CtaSection";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        {/* Section 0: Hero (Locked) */}
        <Hero />

        {/* Section 1: What We Build */}
        <WhatWeBuild />

        {/* Section 2: Services */}
        <Services />

        {/* Section 3: Selected Work */}
        <SelectedWork />

        {/* Section 4: Process Preview */}
        <ProcessPreview />

        {/* Section 5: Why New Stars */}
        <WhyNewStars />

        {/* Section 5.5: Studio Metrics & Client Feedback */}
        <StudioProofSection />

        {/* Section 5.8: Comparison Table & FAQ Accordion */}
        <ComparisonAndFaq />

        {/* Section 6: CTA */}
        <CtaSection />
      </main>
      <Footer />
    </>
  );
}
