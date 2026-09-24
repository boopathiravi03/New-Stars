import Navbar from "../components/layout/Navbar";
import Hero from "../components/hero/Hero";
import WhatWeBuild from "../components/sections/WhatWeBuild";
import Services from "../components/sections/Services";
import SelectedWork from "../components/sections/SelectedWork";
import WhyNewStars from "../components/sections/WhyNewStars";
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

        {/* Section 4: Why New Stars */}
        <WhyNewStars />

        {/* Section 5: CTA */}
        <CtaSection />
      </main>
    </>
  );
}
