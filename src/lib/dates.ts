function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Formats a stored UTC timestamp for `<input type="datetime-local">`, which
 * expects the viewer's local wall-clock time without an offset.
 */
export function toLocalDateTimeInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

export interface RegistrationWindow {
  status: string;
  registrationEnabled: boolean;
  registrationOpensAt: string | null;
  registrationClosesAt: string | null;
}

export function getRegistrationState(event: RegistrationWindow, now: Date) {
  const opensFuture = Boolean(
    event.registrationOpensAt && new Date(event.registrationOpensAt) > now
  );
  const closesPast = Boolean(
    event.registrationClosesAt && new Date(event.registrationClosesAt) < now
  );
  return {
    opensFuture,
    closesPast,
    isOpen:
      event.status === "published" && event.registrationEnabled && !opensFuture && !closesPast,
  };
}
