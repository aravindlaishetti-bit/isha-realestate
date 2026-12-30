import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin/",
        "/api/",
        "/account",
        "/reset-password",
        "/auth/",
      ],
    },
    sitemap: `${BRAND.siteUrl}/sitemap.xml`,
  };
}
