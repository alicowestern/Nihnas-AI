import Link from "next/link";
import type { ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "outlineLight";
type ButtonSize = "md" | "lg";

interface ButtonProps {
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-accent-500 text-navy-950 hover:bg-accent-400 focus-visible:outline-accent-500 shadow-sm ring-1 ring-accent-600/25",
  secondary:
    "bg-teal-700 text-white hover:bg-teal-800 focus-visible:outline-teal-700 shadow-sm",
  outline:
    "border border-navy-900/20 bg-white text-navy-900 hover:border-navy-900/40 hover:bg-slate-50 focus-visible:outline-navy-900",
  outlineLight:
    "border border-white/75 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-white",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3.5 text-base",
};

export function Button({
  href,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
  size = "md",
  className = "",
  children,
}: ButtonProps) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-70 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} disabled={disabled} onClick={onClick} className={classes}>
      {children}
    </button>
  );
}
