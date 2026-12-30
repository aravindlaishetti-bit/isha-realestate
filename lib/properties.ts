import { LAND_TYPES } from "./constants";

export type PropertyStatus = "available" | "coming-soon" | "sold";

export type PropertyType =
  | "Residential Plot"
  | "Villa Plot"
  | "Farm Land"
  | "Open Land"
  | "Agricultural Land"
  | "Commercial Land"
  | "Commercial"
  | "Apartment"
  | "Villa"
  | "Other"
  | (string & {});

export interface Property {
  id?: string;
  slug: string;
  title: string;
  location: string;
  address?: string;
  type: PropertyType;
  landType?: string;
  /** Display price — only present when verified numeric price is stored. */
  price?: string;
  /** Numeric INR price used for budget filtering and sorting. */
  priceValue?: number | null;
  /** Land size display text (e.g. "200 Sq. Yards"). */
  area?: string;
  landSize?: string;
  description: string;
  highlights: string[];
  images: string[];
  status: PropertyStatus;
  featured?: boolean;
  publicationStatus?: "draft" | "published";
  createdAt?: string;
  updatedAt?: string;
}

export interface PropertyImageRow {
  id?: string;
  property_id?: string;
  image_url: string;
  storage_path?: string | null;
  alt_text?: string | null;
  sort_order?: number | null;
  created_at?: string | null;
}

export const LAND_TYPE_OPTIONS: string[] = [...LAND_TYPES];

export const AVAILABILITY_LABELS: Record<PropertyStatus, string> = {
  available: "Available",
  "coming-soon": "Coming Soon",
  sold: "Sold",
};

export const AVAILABILITY_OPTIONS: Array<{ value: PropertyStatus; label: string }> = [
  { value: "available", label: "Available" },
  { value: "coming-soon", label: "Coming Soon" },
  { value: "sold", label: "Sold" },
];
