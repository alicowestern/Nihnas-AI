interface ImagePlaceholderProps {
  label: string;
  aspectClass?: string;
  tone?: "light" | "dark";
  shape?: "rectangle" | "circle";
  caption?: string;
  className?: string;
}

/**
 * Replaceable image placeholder for genuine initiative and portrait photos.
 * Swap with `next/image` once real photographs are supplied or uploaded via CMS.
 */
export function ImagePlaceholder({
  label,
  aspectClass = "aspect-[16/10]",
  tone = "light",
  shape = "rectangle",
  caption,
  className = "",
}: ImagePlaceholderProps) {
  const shapeClass = shape === "circle" ? "rounded-full" : "rounded-lg";
  const toneClass =
    tone === "dark"
      ? "border-white/25 bg-navy-950/60 text-white/85"
      : "border-slate-300 bg-slate-100 text-slate-600";

  return (
    <div
      role="img"
      aria-label={label}
      className={`relative flex flex-col items-center justify-center overflow-hidden border border-dashed p-4 text-center ${aspectClass} ${shapeClass} ${toneClass} ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        className="mb-2 h-7 w-7 opacity-60"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 19.5h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5z"
        />
      </svg>
      <span className="max-w-xs text-xs font-medium leading-snug">{label}</span>
      {caption ? (
        <span className="mt-1 text-[11px] opacity-75">{caption}</span>
      ) : null}
    </div>
  );
}
