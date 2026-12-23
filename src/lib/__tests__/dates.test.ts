import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getRegistrationState, toLocalDateTimeInput } from "@/lib/dates";

describe("event dates", () => {
  beforeEach(() => vi.stubEnv("TZ", "Africa/Addis_Ababa"));
  afterEach(() => vi.unstubAllEnvs());

  it("round-trips a registration time through the local-time input unchanged", () => {
    const stored = "2026-03-01T22:30:00.000Z";
    const input = toLocalDateTimeInput(stored);

    expect(input).toBe("2026-03-02T01:30");
    expect(new Date(input).toISOString()).toBe(stored);
  });

  it("returns an empty input for missing or invalid values", () => {
    expect(toLocalDateTimeInput(null)).toBe("");
    expect(toLocalDateTimeInput("nope")).toBe("");
  });

  it("opens registration only inside the configured window", () => {
    const event = {
      status: "published",
      registrationEnabled: true,
      registrationOpensAt: "2026-03-01T00:00:00Z",
      registrationClosesAt: "2026-03-10T00:00:00Z",
    };
    const isOpen = (now: string) => getRegistrationState(event, new Date(now)).isOpen;

    expect(isOpen("2026-02-28T00:00:00Z")).toBe(false);
    expect(isOpen("2026-03-05T00:00:00Z")).toBe(true);
    expect(isOpen("2026-03-11T00:00:00Z")).toBe(false);
  });
});
