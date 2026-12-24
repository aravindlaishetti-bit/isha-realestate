import { BRAND } from "./constants";

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const WHATSAPP_MESSAGES = {
  general:
    "Hello ISHA REALESTATE, I would like to know more about your property opportunities. Please share the details.",
  siteVisit:
    "Hello ISHA REALESTATE, I would like to book a site visit. Please share the available options and details.",
  propertyEnquiry: (propertyTitle: string) =>
    `Hello ISHA REALESTATE, I would like to know more about "${propertyTitle}". Please share the details.`,
  location:
    "Hello ISHA REALESTATE, I would like to know more about property locations and connectivity in Hyderabad. Please share the details.",
  clearTitle:
    "Hello ISHA REALESTATE, I would like guidance on understanding property documents and available document information. Please assist me.",
  contact:
    "Hello ISHA REALESTATE, I would like to get in touch regarding property opportunities. Please contact me.",
} as const;

export interface SiteVisitEnquiry {
  name: string;
  phone: string;
  interestedProperty: string;
  preferredDate: string;
  message: string;
}

export function buildSiteVisitMessage(data: SiteVisitEnquiry): string {
  const lines = [
    "Hello ISHA REALESTATE, I would like to book a site visit.",
    "",
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Interested Property: ${data.interestedProperty || "Not specified"}`,
    `Preferred Visit Date: ${data.preferredDate || "Not specified"}`,
  ];
  if (data.message.trim()) {
    lines.push(`Message: ${data.message.trim()}`);
  }
  lines.push("", "Please share the details. Thank you.");
  return lines.join("\n");
}

export interface ContactEnquiry {
  name: string;
  phone: string;
  email: string;
  message: string;
}

export function buildContactMessage(data: ContactEnquiry): string {
  const lines = [
    "Hello ISHA REALESTATE, I would like to get in touch.",
    "",
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
  ];
  if (data.email.trim()) {
    lines.push(`Email: ${data.email.trim()}`);
  }
  if (data.message.trim()) {
    lines.push(`Message: ${data.message.trim()}`);
  }
  lines.push("", "Please contact me. Thank you.");
  return lines.join("\n");
}
