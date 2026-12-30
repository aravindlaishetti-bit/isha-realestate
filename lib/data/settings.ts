import { cache } from "react";
import { BRAND } from "@/lib/constants";
import { getSafeServerClient } from "@/lib/supabase/server";
import type { SiteSettingsRow } from "@/lib/types/admin";

export interface PublicBusinessSettings {
  name: string;
  tagline: string;
  phone: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  email: string;
  emailHref: string;
  instagramUrl: string;
  location: string;
}

function formatPhoneDisplay(raw: string, fallback: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return raw.trim() || fallback;
}

function cleanPhoneDigits(raw: string, fallback: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return fallback;
}

export function defaultBusinessSettings(): PublicBusinessSettings {
  return {
    name: BRAND.name,
    tagline: BRAND.tagline,
    phone: BRAND.phone,
    phoneDisplay: BRAND.phoneDisplay,
    phoneHref: BRAND.phoneHref,
    whatsappNumber: BRAND.whatsappNumber,
    whatsappDisplay: BRAND.whatsappDisplay,
    email: BRAND.email,
    emailHref: BRAND.emailHref,
    instagramUrl: BRAND.instagramUrl,
    location: BRAND.location,
  };
}

async function loadSettings(): Promise<PublicBusinessSettings> {
  const fallback = defaultBusinessSettings();
  const supabase = await getSafeServerClient();
  if (!supabase) return fallback;

  try {
    const { data, error } = await supabase
      .from("public_site_settings")
      .select("id, business_phone, whatsapp_number, business_email, instagram_url, tagline, location_text")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return fallback;
    const row = data as unknown as SiteSettingsRow;

    const phoneRaw = row.business_phone?.trim() || fallback.phone;
    const phoneDigits = phoneRaw.replace(/\D/g, "");
    const phoneForHref = cleanPhoneDigits(phoneRaw, "919991117748");
    const whatsappDigits = cleanPhoneDigits(
      row.whatsapp_number?.trim() || fallback.whatsappNumber,
      fallback.whatsappNumber
    );
    const email = row.business_email?.trim() || fallback.email;

    return {
      name: BRAND.name,
      tagline: row.tagline?.trim() || fallback.tagline,
      phone: phoneDigits || fallback.phone,
      phoneDisplay: formatPhoneDisplay(phoneRaw, fallback.phoneDisplay),
      phoneHref: `tel:+${phoneForHref}`,
      whatsappNumber: whatsappDigits,
      whatsappDisplay: formatPhoneDisplay(row.whatsapp_number || phoneRaw, fallback.whatsappDisplay),
      email,
      emailHref: `mailto:${email}`,
      instagramUrl: row.instagram_url?.trim() || fallback.instagramUrl,
      location: row.location_text?.trim() || fallback.location,
    };
  } catch {
    return fallback;
  }
}

export const getSiteSettings = cache(loadSettings);
