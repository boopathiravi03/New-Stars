import { useState, type FormEvent } from "react";
import { ArrowLeft, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "../../router";
import { gameApi, saveAuth } from "../api";
import type { AuthUser } from "../types";

interface AuthModalProps {
  backendOnline: boolean | null;
  providerLabel: string;
  onAuthenticated: (user: AuthUser) => void;
}

export default function AuthModal({ backendOnline, providerLabel, onAuthenticated }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res =
        mode === "register"
          ? await gameApi.register(name, email, password)
          : await gameApi.login(email, password);
      saveAuth(res.access_token, res.user);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(ellipse 65% 55% at 50% 35%, rgba(139, 92, 246, 0.16) 0%, #09090B 68%)",
        color: "#F4F4F5",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "460px",
          background: "rgba(18, 18, 26, 0.92)",
          border: "1px solid rgba(139, 92, 246, 0.35)",
          borderRadius: "10px",
          padding: "clamp(1.75rem, 4vw, 2.5rem)",
          backdropFilter: "blur(18px)",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              fontSize: "0.66rem",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#A1A1AA",
            }}
          >
            <ArrowLeft size={13} />
            <span>Main Site</span>
          </Link>

          <span
            style={{
              fontSize: "0.6rem",
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              padding: "3px 8px",
              borderRadius: "999px",
              background: backendOnline ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              color: backendOnline ? "#34D399" : "#F87171",
              border: `1px solid ${backendOnline ? "rgba(52,211,153,0.3)" : "rgba(248,113,113,0.3)"}`,
            }}
          >
            {backendOnline ? `API Live · ${providerLabel}` : backendOnline === false ? "Backend Offline" : "Checking API…"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", marginBottom: "0.6rem" }}>
          <Sparkles size={20} color="#22D3EE" />
          <span style={{ fontSize: "0.68rem", fontWeight: 800, letterSpacing: "0.24em", color: "#C084FC", textTransform: "uppercase" }}>
            NEWSTARS HQ
          </span>
        </div>

        <h1 style={{ fontSize: "clamp(1.65rem, 3.5vw, 2.15rem)", fontWeight: 900, lineHeight: 1.05, marginBottom: "0.65rem" }}>
          Enter the Autonomous AI Company.
        </h1>

        <p style={{ fontSize: "0.86rem", lineHeight: 1.6, color: "#A1A1AA", marginBottom: "1.5rem" }}>
          Explore a 10-room 3D virtual office, meet 13 specialized AI employees (including Siva &amp; Sarika in the CEO Cabin),
          attend meetings, approve decisions, and receive verified downloadable software artifacts.
        </p>

        {backendOnline === false && (
          <div
            style={{
              marginBottom: "1.25rem",
              padding: "0.75rem 0.9rem",
              borderRadius: "6px",
              background: "rgba(245, 158, 11, 0.1)",
              border: "1px solid rgba(245, 158, 11, 0.3)",
              fontSize: "0.76rem",
              lineHeight: 1.5,
              color: "#FCD34D",
            }}
          >
            {typeof window !== "undefined" &&
            (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") ? (
              <>
                Start the FastAPI backend first:
                <code style={{ display: "block", marginTop: "0.35rem", color: "#FFFFFF" }}>
                  cd backend && python -m uvicorn app.main:app --port 8000
                </code>
              </>
            ) : (
              "The API server is waking up or temporarily unreachable. Please wait a few seconds and refresh this page."
            )}
          </div>
        )}

        {/* Mode Toggle */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.35rem",
            padding: "0.25rem",
            background: "#0C0C12",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "6px",
            marginBottom: "1.25rem",
          }}
        >
          {(["register", "login"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError("");
              }}
              style={{
                padding: "0.55rem",
                borderRadius: "4px",
                fontSize: "0.7rem",
                fontWeight: 700,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                background: mode === m ? "#8B5CF6" : "transparent",
                color: mode === m ? "#FFFFFF" : "#A1A1AA",
              }}
            >
              {m === "register" ? "Create Account" : "Sign In"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          {mode === "register" && (
            <input
              type="text"
              required
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
            />
          )}
          <input
            type="email"
            required
            placeholder="founder@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />

          {error && (
            <p role="alert" style={{ fontSize: "0.78rem", color: "#F87171" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || backendOnline === false}
            style={{
              marginTop: "0.35rem",
              padding: "0.85rem",
              borderRadius: "6px",
              background: busy || backendOnline === false ? "#3F3F46" : "linear-gradient(90deg, #8B5CF6, #06B6D4)",
              color: "#FFFFFF",
              fontSize: "0.74rem",
              fontWeight: 800,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
            }}
          >
            {busy ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
            <span>{mode === "register" ? "Enter Virtual HQ" : "Sign In & Resume"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.75rem 0.9rem",
  borderRadius: "6px",
  border: "1px solid rgba(255,255,255,0.14)",
  background: "#0C0C12",
  color: "#F4F4F5",
  fontSize: "0.88rem",
  outline: "none",
};
