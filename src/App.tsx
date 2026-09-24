import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Router, useRouter } from "./router";
import Home from "./pages/Home";
import Work from "./pages/Work";
import FarmTradingCaseStudy from "./pages/case-studies/FarmTradingCaseStudy";
import VissionHealthCaseStudy from "./pages/case-studies/VissionHealthCaseStudy";
import TribalLinguaCaseStudy from "./pages/case-studies/TribalLinguaCaseStudy";

gsap.registerPlugin(ScrollTrigger);

function AppRoutes() {
  const { path } = useRouter();

  // Route matching
  if (path === "/work") {
    return <Work />;
  }
  if (path === "/work/farm-trading") {
    return <FarmTradingCaseStudy />;
  }
  if (path === "/work/vission-health") {
    return <VissionHealthCaseStudy />;
  }
  if (path === "/work/tribal-lingua-ai") {
    return <TribalLinguaCaseStudy />;
  }

  return <Home />;
}

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15 });
    const rafCb = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(rafCb);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(rafCb);
      lenis.destroy();
    };
  }, []);

  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}
