import Navbar from "../components/layout/Navbar";
import Hero from "../components/hero/Hero";
import WhatWeBuild from "../components/sections/WhatWeBuild";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <WhatWeBuild />
      </main>
    </>
  );
}
