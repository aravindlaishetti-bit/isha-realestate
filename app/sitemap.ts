import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/constants";
import { properties } from "@/lib/properties";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = BRAND.siteUrl;

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/about",
    "/properties",
    "/locations",
    "/clear-title-guidance",
    "/site-visit",
    "/contact",
    "/privacy-policy",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/properties" ? 0.9 : 0.7,
  }));

  const propertyRoutes: MetadataRoute.Sitemap = properties.map((p) => ({
    url: `${base}/properties/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...propertyRoutes];
}
