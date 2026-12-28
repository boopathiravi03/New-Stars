import { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import MagneticButton from "../components/ui/MagneticButton";
import { useRouter } from "../router";

export default function NotFound() {
  const { navigate } = useRouter();

  useEffect(() => {
    document.title = "New Stars | Page Not Found";
  }, []);

  return (
    <>
      <Navbar />
      <main
        style={{
          minHeight: "82vh",
          background: "#FBF7EF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "clamp(6rem, 12vh, 8rem) clamp(1.5rem, 5vw, 5.5rem)",
        }}
      >
        <div style={{ maxWidth: "620px", textAlign: "center" }}>
          <p
            style={{
              fontSize: "0.62rem",
              fontWeight: 700,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#BE6C11",
              marginBottom: "1rem",
            }}
          >
            Error 404
          </p>

          <h1
            style={{
              fontSize: "clamp(3rem, 9vw, 6.5rem)",
              fontWeight: 900,
              letterSpacing: "-0.04em",
              lineHeight: 0.92,
              color: "#1F3123",
              textTransform: "uppercase",
              marginBottom: "1.25rem",
            }}
          >
            OFF THE<br />
            MAP.
          </h1>

          <p
            style={{
              fontSize: "1rem",
              lineHeight: 1.65,
              color: "#445648",
              marginBottom: "2.25rem",
            }}
          >
            The page you&apos;re looking for has moved or doesn&apos;t exist. Head back home or explore our recent
            work.
          </p>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: "0.9rem" }}>
            <MagneticButton
              primary
              icon={<ArrowLeft size={14} strokeWidth={2.4} />}
              onClick={() => navigate("/")}
            >
              BACK TO HOME
            </MagneticButton>
            <MagneticButton
              icon={<ArrowRight size={14} strokeWidth={2.4} />}
              onClick={() => navigate("/work")}
            >
              VIEW WORK
            </MagneticButton>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
