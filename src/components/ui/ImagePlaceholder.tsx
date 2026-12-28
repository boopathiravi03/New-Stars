import { Image as ImageIcon } from "lucide-react";

interface ImagePlaceholderProps {
  id: string;
  label: string;
  recommendedSize: string;
  aspectRatio?: string;
  filename: string;
  src?: string;
  alt?: string;
  compact?: boolean;
}

/**
 * Editorial image placeholder slot.
 * Once you provide the real image under public/images/<filename>,
 * pass src="/images/<filename>" to render it seamlessly in place.
 */
export default function ImagePlaceholder({
  id,
  label,
  recommendedSize,
  aspectRatio = "16 / 9",
  filename,
  src,
  alt,
  compact = false,
}: ImagePlaceholderProps) {
  if (src) {
    return (
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio,
          overflow: "hidden",
          borderRadius: "4px",
          border: "1px solid #DECDB0",
          background: "#F6EFE2",
        }}
      >
        <img
          src={src}
          alt={alt || label}
          loading="lazy"
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      </div>
    );
  }

  return (
    <div
      data-image-slot={id}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio,
        borderRadius: "4px",
        border: "1.5px dashed #CDB999",
        background:
          "repeating-linear-gradient(-45deg, #F6EFE2, #F6EFE2 10px, #EDE1CC 10px, #EDE1CC 20px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: compact ? "0.75rem" : "1.5rem",
        gap: compact ? "0.3rem" : "0.5rem",
        transition: "border-color 0.2s ease",
      }}
    >
      <div
        style={{
          width: compact ? "28px" : "40px",
          height: compact ? "28px" : "40px",
          borderRadius: "4px",
          background: "#FBF7EF",
          border: "1px solid #DECDB0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#BE6C11",
          boxShadow: "0 2px 6px rgba(31, 49, 35, 0.04)",
        }}
      >
        <ImageIcon size={compact ? 14 : 18} strokeWidth={2} />
      </div>

      <span
        style={{
          fontSize: compact ? "0.62rem" : "0.72rem",
          fontWeight: 700,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: "#1F3123",
        }}
      >
        {label}
      </span>

      <span
        style={{
          fontSize: compact ? "0.58rem" : "0.68rem",
          color: "#445648",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {recommendedSize}
      </span>

      {!compact && (
        <code
          style={{
            marginTop: "0.2rem",
            fontSize: "0.64rem",
            color: "#BE6C11",
            background: "rgba(190, 108, 17, 0.08)",
            border: "1px solid rgba(190, 108, 17, 0.18)",
            padding: "0.18rem 0.5rem",
            borderRadius: "2px",
          }}
        >
          public/images/{filename}
        </code>
      )}
    </div>
  );
}
