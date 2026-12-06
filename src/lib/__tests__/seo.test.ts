import { afterEach, describe, expect, it, vi } from "vitest";
import { buildRootJsonLd, createPageMetadata, serializeJsonLd } from "@/lib/seo";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("SEO helpers and structured data", () => {
  it("builds canonical, OpenGraph, Twitter, and bilingual brand metadata", () => {
    const meta = createPageMetadata({
      title: "About Us",
      description: "About Nihnas AI in Mekelle, Tigray.",
      path: "/about",
      keywords: ["About Nihnas AI"],
    });

    expect(meta.alternates?.canonical).toBe("/about");
    expect(meta.openGraph?.url).toBe("/about");
    expect(meta.openGraph?.siteName).toContain("ንሕናስ AI");
    expect(meta.openGraph?.siteName).toContain("Nihnas AI");
    expect(meta.keywords).toEqual(
      expect.arrayContaining(["ንሕናስ AI official website", "Nihnas AI official website"])
    );
  });

  it("generates Organization and WebSite JSON-LD anchored to NEXT_PUBLIC_SITE_URL", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://nihnas-ai.org");
    const jsonLd = buildRootJsonLd();
    const [org, site] = jsonLd["@graph"];

    expect(org["@type"]).toEqual(["Organization", "EducationalOrganization"]);
    expect(org.url).toBe("https://nihnas-ai.org");
    expect(org.alternateName).toContain("ንሕናስ AI Official Website");
    expect(site["@type"]).toBe("WebSite");
    expect(site.url).toBe("https://nihnas-ai.org");
    expect(site.alternateName).toContain("Nihnas AI Official Website");
  });

  it("escapes angle brackets when serializing JSON-LD", () => {
    const serialized = serializeJsonLd({ name: "</script><script>alert(1)" });
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
  });
});
