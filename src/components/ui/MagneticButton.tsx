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
    borderRadius: "2px",
    transition: "background 0.25s ease, border-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease",
  };

  const primaryStyle: CSSProperties = {
    ...base,
    background: isHovered ? "#22252A" : "#1F3123",
    color: "#FBF7EF",
    border: "1px solid #1F3123",
    boxShadow: isHovered ? "0 4px 16px rgba(31, 49, 35, 0.14)" : "none",
  };

  const secondaryStyle: CSSProperties = {
    ...base,
    background: isHovered ? "#FBF7EF" : "transparent",
    color: "#1F3123",
    border: isHovered ? "1px solid #C4C9D3" : "1px solid #DECDB0",
    boxShadow: isHovered ? "0 2px 10px rgba(31, 49, 35, 0.04)" : "none",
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
