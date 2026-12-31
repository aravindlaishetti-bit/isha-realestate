import RegisterPrompt from "@/components/ui/RegisterPrompt";
import { Header } from "@/components/layout/Header";
import { HomeOnlyFooter as Footer } from "@/components/layout/HomeOnlyFooter";

import { LiveChatbot } from "@/components/chatbot/LiveChatbot";
import { BRAND } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data/settings";
import { buildWhatsAppLink, DEFAULT_WHATSAPP_MESSAGE } from "@/lib/whatsapp";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const whatsappHref = buildWhatsAppLink(DEFAULT_WHATSAPP_MESSAGE, settings.whatsappNumber);

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: BRAND.name,
    slogan: settings.tagline,
    url: BRAND.siteUrl,
    telephone: settings.phoneHref.replace("tel:", ""),
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Hyderabad",
      addressRegion: "Telangana",
      addressCountry: "IN",
    },
    areaServed: {
      "@type": "State",
      name: "Telangana",
    },
    sameAs: [settings.instagramUrl],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <Header
        phoneHref={settings.phoneHref}
        phoneDisplay={settings.phoneDisplay}
        whatsappHref={whatsappHref}
      />
      <div className="flex-1 flex flex-col [&>main]:flex-1">{children}
      <RegisterPrompt /></div>
      <Footer
        email={settings.email}
        emailHref={settings.emailHref}
        instagramUrl={settings.instagramUrl}
        phoneHref={settings.phoneHref}
        phoneDisplay={settings.phoneDisplay}
        whatsappHref={whatsappHref}
        whatsappDisplay={settings.whatsappDisplay}
        location={settings.location}
      />

      <LiveChatbot />
    </>
  );
}
