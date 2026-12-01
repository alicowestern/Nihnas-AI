import type { ReactNode } from "react";

interface StateNoticeProps {
  variant: "empty" | "loading" | "error" | "info";
  title: string;
  description: string;
  action?: ReactNode;
}

const containerStyles: Record<StateNoticeProps["variant"], string> = {
  empty: "border-slate-200 bg-slate-50 text-slate-700",
  loading: "border-teal-700/20 bg-teal-50/60 text-navy-900",
  error: "border-red-200 bg-red-50 text-red-900",
  info: "border-amber-600/25 bg-accent-50 text-navy-900",
};

export function StateNotice({
  variant,
  title,
  description,
  action,
}: StateNoticeProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`rounded-lg border p-6 ${containerStyles[variant]}`}
    >
      <div className="flex items-start gap-3">
        {variant === "loading" ? (
          <span
            aria-hidden="true"
            className="mt-1 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-teal-700 border-t-transparent"
          />
        ) : null}
        <div>
          <h3 className="text-base font-semibold">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed opacity-90">{description}</p>
          {action ? <div className="mt-4">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}
