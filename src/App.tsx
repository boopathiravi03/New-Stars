import { Suspense, lazy, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Router, useRouter } from "./router";
import StarLogoIntro from "./components/logo/StarLogoIntro";

const Home = lazy(() => import("./pages/Home"));
const Work = lazy(() => import("./pages/Work"));
const FarmTradingCaseStudy = lazy(() => import("./pages/case-studies/FarmTradingCaseStudy"));
const VissionHealthCaseStudy = lazy(() => import("./pages/case-studies/VissionHealthCaseStudy"));
const TribalLinguaCaseStudy = lazy(() => import("./pages/case-studies/TribalLinguaCaseStudy"));
const Solutions = lazy(() => import("./pages/Solutions"));
const SolutionDetail = lazy(() => import("./pages/SolutionDetail"));
const Industries = lazy(() => import("./pages/Industries"));
const IndustryDetail = lazy(() => import("./pages/IndustryDetail"));
const Process = lazy(() => import("./pages/Process"));
const Technologies = lazy(() => import("./pages/Technologies"));
const Contact = lazy(() => import("./pages/Contact"));
const LogoShowcase = lazy(() => import("./pages/LogoShowcase"));
const AnimationGame = lazy(() => import("./pages/AnimationGame"));
const NotFound = lazy(() => import("./pages/NotFound"));

gsap.registerPlugin(ScrollTrigger);

function PageLoader() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#FBF7EF",
        color: "#6B7465",
        fontSize: "0.65rem",
        fontWeight: 700,
        letterSpacing: "0.22em",
        textTransform: "uppercase",
      }}
    >
      <span>NEW STARS</span>
      <span style={{ color: "#BE6C11", marginLeft: "0.4rem" }}>★</span>
    </div>
  );
}

function AppRoutes() {
  const { path } = useRouter();

  // Route matching
  if (path === "/" || path === "") {
    return <Home />;
  }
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
  if (path === "/solutions") {
    return <Solutions />;
  }
  if (path.startsWith("/solutions/")) {
    const slug = path.replace("/solutions/", "").split("/")[0];
    return <SolutionDetail slug={slug} />;
  }
  if (path === "/industries") {
    return <Industries />;
  }
  if (path.startsWith("/industries/")) {
    const slug = path.replace("/industries/", "").split("/")[0];
    return <IndustryDetail slug={slug} />;
  }
  if (path === "/process") {
    return <Process />;
  }
  if (path === "/technologies") {
    return <Technologies />;
  }
  if (path === "/contact") {
    return <Contact />;
  }
  if (path === "/logo") {
    return <LogoShowcase />;
  }
  if (path === "/game") {
    return <AnimationGame />;
  }

  return <NotFound />;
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
      <StarLogoIntro />
      <Suspense fallback={<PageLoader />}>
        <AppRoutes />
      </Suspense>
    </Router>
  );
}
