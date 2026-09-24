import { useRef, useState, type CSSProperties, type ReactNode } from "react";

interface MagneticButtonProps {
  children: ReactNode;
  primary?: boolean;
  onClick?: () => void;
  "aria-label"?: string;
  icon?: ReactNode;
}

export default function MagneticButton({
  children,
  primary = false,
  onClick,
  "aria-label": ariaLabel,
  icon,
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
    btn.style.transition = "transform 0.08s ease-out";
  };

  const handleMouseLeave = () => {
    const btn = btnRef.current;
    if (!btn) return;
    setIsHovered(false);
    btn.style.transform = "translate(0, 0)";
    btn.style.transition = "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)";
  };

  const base: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.6rem",
    padding: "0.85rem 1.85rem",
    fontSize: "0.625rem",
    fontWeight: 700,
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    cursor: "pointer",
    fontFamily: "inherit",
    whiteSpace: "nowrap",
    textDecoration: "none",
    position: "relative",
    overflow: "hidden",
    transition: "background 0.25s ease, border-color 0.25s ease, color 0.25s ease",
  };

  const primaryStyle: CSSProperties = {
    ...base,
    background: isHovered ? "#EAEFF9" : "#F5F7FA",
    color: "#05060A",
    border: "1px solid transparent",
    boxShadow: isHovered ? "0 4px 20px rgba(245,247,250,0.12)" : "none",
  };

  const secondaryStyle: CSSProperties = {
    ...base,
    background: isHovered ? "rgba(245,247,250,0.04)" : "transparent",
    color: isHovered ? "#F5F7FA" : "rgba(245,247,250,0.72)",
    border: isHovered ? "1px solid rgba(245,247,250,0.45)" : "1px solid rgba(245,247,250,0.18)",
  };

  return (
    <button
      ref={btnRef}
      style={primary ? primaryStyle : secondaryStyle}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      <span>{children}</span>
      {icon && (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            transform: isHovered ? "translateX(3px)" : "translateX(0)",
            transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {icon}
        </span>
      )}
    </button>
  );
}
