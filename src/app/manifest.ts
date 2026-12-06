import type { MetadataRoute } from "next";
import { BRAND_DISPLAY_NAME, DEFAULT_SEO_DESCRIPTION } from "@/lib/seo";
import { organizationInfo } from "@/data/siteContent";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND_DISPLAY_NAME} — Official Website`,
    short_name: organizationInfo.name,
    description: DEFAULT_SEO_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0f1a24",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
