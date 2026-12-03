import { describe, expect, it } from "vitest";
import { readApiResponse } from "@/lib/api/response";

describe("readApiResponse", () => {
  it("parses an object using the declared response contract", async () => {
    const response = new Response(JSON.stringify({ message: "Saved" }));
    await expect(readApiResponse<{ message: string }>(response)).resolves.toEqual({
      message: "Saved",
    });
  });

  it("rejects primitive JSON payloads", async () => {
    const response = new Response(JSON.stringify(null));
    await expect(readApiResponse<{ message: string }>(response)).rejects.toThrow(
      "invalid response"
    );
  });
});
