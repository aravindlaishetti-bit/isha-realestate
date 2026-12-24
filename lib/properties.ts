export type PropertyStatus = "available" | "coming-soon" | "sold";

export type PropertyType =
  | "Residential Plot"
  | "Villa Plot"
  | "Farm Land"
  | "Apartment"
  | "Villa"
  | "Commercial"
  | "Other";

export interface Property {
  slug: string;
  title: string;
  location: string;
  type: PropertyType;
  /**
   * Display price. Only set when a genuine, verified price is available.
   * Do not invent or estimate prices.
   */
  price?: string;
  /**
   * Plot/area details. Only set when verified information is available.
   */
  area?: string;
  description: string;
  highlights: string[];
  /** Local image paths under /public (e.g. /images/properties/...). */
  images: string[];
  status: PropertyStatus;
  featured?: boolean;
}

/**
 * Property listings.
 *
 * IMPORTANT:
 * - Do not add fake listings, fake prices, or unverified details.
 * - Add only genuine properties with confirmed information.
 * - This structure is ready for future CMS/database integration.
 */
export const properties: Property[] = [];

export function getPropertyBySlug(slug: string): Property | undefined {
  return properties.find((p) => p.slug === slug);
}

export function getFeaturedProperties(): Property[] {
  return properties.filter((p) => p.featured);
}

export function getAvailableProperties(): Property[] {
  return properties.filter((p) => p.status !== "sold");
}
