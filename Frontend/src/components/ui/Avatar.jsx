import { useState } from "react";
import { getInitials } from "../../utils/formatters";

const SIZE_CLASSES = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-xl",
};

export function Avatar({ src, name = "", size = "md", className = "" }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-muted)] font-semibold text-[var(--text-primary)] select-none ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={name || "User avatar"}
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
