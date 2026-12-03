/**
 * Escapes an untrusted value for a CSV cell and neutralizes spreadsheet formulas.
 */
export function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[\t\r ]*[=+\-@]/.test(raw) ? `'${raw}` : raw;

  if (safe.includes(",") || safe.includes('"') || safe.includes("\n") || safe.includes("\r")) {
    return `"${safe.replace(/"/g, '""')}"`;
  }

  return safe;
}
