import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/constants";
import { getPublishedProperties } from "@/lib/data/properties";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = BRAND.siteUrl;

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/buy-land",
    "/sell-land",
    "/lands",
    "/properties",
    "/services",
    "/about",
    "/contact",
    "/privacy-policy",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/lands" ? "weekly" : "monthly",
    priority:
      route === ""
        ? 1
        : route === "/lands" || route === "/properties"
          ? 0.9
          : 0.7,
  }));

  const { properties } = await getPublishedProperties();
  const propertyRoutes: MetadataRoute.Sitemap = properties.map((p) => ({
    url: `${base}/properties/${p.slug}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...propertyRoutes];
}
