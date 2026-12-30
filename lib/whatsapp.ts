import { BRAND } from "./constants";
import { toWhatsAppDigits } from "./utils";

export function buildWhatsAppLink(
  message: string,
  whatsappNumber: string = BRAND.whatsappNumber
): string {
  const digits = toWhatsAppDigits(whatsappNumber) ?? BRAND.whatsappNumber;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Builds a WhatsApp link addressed to a customer's phone number (e.g. from admin panel). */
export function buildCustomerWhatsAppLink(phone: string, message: string): string | null {
  const digits = toWhatsAppDigits(phone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Exact pre-filled message used by the header, mobile, and floating WhatsApp actions. */
export const DEFAULT_WHATSAPP_MESSAGE =
  "Hi ISHA REALESTATE, I am interested in your land properties. Please share the details.";

export const DEFAULT_WHATSAPP_HREF = buildWhatsAppLink(DEFAULT_WHATSAPP_MESSAGE);

export const WHATSAPP_MESSAGES = {
  default: DEFAULT_WHATSAPP_MESSAGE,
  siteVisit:
    "Hi ISHA REALESTATE, I would like to book a site visit. Please share the available options and details.",
  buyLand:
    "Hi ISHA REALESTATE, I am interested in buying land. Please share the currently available options and details.",
  sellLand:
    "Hi ISHA REALESTATE, I would like to enquire about selling my land. Please guide me on the next steps.",
  clearTitle:
    "Hi ISHA REALESTATE, I would like to enquire about property documents and available document information. Please assist me.",
  contact:
    "Hi ISHA REALESTATE, I would like to get in touch regarding land properties. Please contact me.",
} as const;

export function buildPropertyWhatsAppMessage(
  title: string,
  slug?: string
): string {
  const lines = [
    `Hi ISHA REALESTATE, I am interested in the property "${title}".`,
  ];
  if (slug && BRAND.siteUrl) {
    lines.push(`Link: ${BRAND.siteUrl}/properties/${slug}`);
  }
  lines.push("Please share availability, pricing and site visit details.");
  return lines.join("\n");
}

export interface SiteVisitEnquiry {
  name: string;
  phone: string;
  interestedProperty: string;
  preferredDate: string;
  message: string;
  email?: string;
  preferredTime?: string;
}

export function buildSiteVisitMessage(data: SiteVisitEnquiry): string {
  const lines = [
    "Hi ISHA REALESTATE, I would like to book a site visit.",
    "",
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Preferred Property / Location: ${data.interestedProperty || "Not specified"}`,
    `Preferred Visit Date: ${data.preferredDate || "Not specified"}`,
  ];
  if (data.email?.trim()) {
    lines.push(`Email: ${data.email.trim()}`);
  }
  if (data.preferredTime?.trim()) {
    lines.push(`Preferred Time: ${data.preferredTime.trim()}`);
  }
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
  subject?: string;
}

export function buildContactMessage(data: ContactEnquiry): string {
  const lines = [
    "Hi ISHA REALESTATE, I would like to get in touch.",
    "",
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
  ];
  if (data.email.trim()) {
    lines.push(`Email: ${data.email.trim()}`);
  }
  if (data.subject?.trim()) {
    lines.push(`Subject: ${data.subject.trim()}`);
  }
  if (data.message.trim()) {
    lines.push(`Message: ${data.message.trim()}`);
  }
  lines.push("", "Please contact me. Thank you.");
  return lines.join("\n");
}

export interface LandEnquiry {
  intent: "buy" | "sell";
  name: string;
  phone: string;
  location: string;
  landType: string;
  size: string;
  budget?: string;
  message?: string;
  email?: string;
  expectedPrice?: string;
  imagesCount?: number;
}

export function buildLandEnquiryMessage(data: LandEnquiry): string {
  const heading =
    data.intent === "buy"
      ? "Hi ISHA REALESTATE, I would like to enquire about buying land."
      : "Hi ISHA REALESTATE, I would like to enquire about selling my land.";
  const lines = [
    heading,
    "",
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Location / Mandal: ${data.location}`,
    `Land Type: ${data.landType || "Not specified"}`,
    `Approximate Size: ${data.size || "Not specified"}`,
  ];
  if (data.email?.trim()) {
    lines.push(`Email: ${data.email.trim()}`);
  }
  if (data.intent === "buy" && data.budget?.trim()) {
    lines.push(`Approximate Budget: ${data.budget.trim()}`);
  }
  if (data.intent === "sell") {
    const expected = data.expectedPrice?.trim() || data.budget?.trim();
    if (expected) {
      lines.push(`Expected Price: ${expected}`);
    }
  }
  if (data.message?.trim()) {
    lines.push(`Property Description: ${data.message.trim()}`);
  }
  if (typeof data.imagesCount === "number" && data.imagesCount > 0) {
    lines.push(`Property images attached on website enquiry: ${data.imagesCount}`);
  }
  lines.push("", "Please share the details. Thank you.");
  return lines.join("\n");
}
