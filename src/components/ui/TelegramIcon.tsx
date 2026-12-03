export function TelegramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle cx="12" cy="12" r="12" fill="#229ED9" />
      <path
        d="m18.7 6.3-2.2 10.6c-.16.75-.61.94-1.24.58l-3.43-2.53-1.65 1.59c-.18.18-.34.34-.69.34l.25-3.49 6.35-5.74c.28-.25-.06-.39-.43-.14L7.8 12.5l-3.4-1.1c-.74-.23-.75-.74.16-1.1l13.3-5.13c.61-.23 1.15.14.95 1.13Z"
        fill="white"
      />
    </svg>
  );
}
