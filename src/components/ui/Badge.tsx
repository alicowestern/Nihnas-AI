import type { ReactNode } from "react";

type BadgeVariant = "teal" | "navy" | "amber" | "neutral";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  teal: "bg-teal-50 text-teal-800 border-teal-700/15",
  navy: "bg-navy-900/5 text-navy-900 border-navy-900/15",
  amber: "bg-accent-50 text-accent-700 border-accent-600/20",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
};

export function Badge({
  variant = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
