import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { BRAND } from "@/lib/constants";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: {
    default: "ISHA REALESTATE | Explore Properties. Find Your Place.",
    template: "%s | ISHA REALESTATE",
  },
  description:
    "ISHA REALESTATE is a premium real estate consultancy in Hyderabad, Telangana. Explore property opportunities with personal guidance, site visit assistance, and clear communication.",
  keywords: [
    "ISHA REALESTATE",
    "real estate Hyderabad",
    "property consultancy Hyderabad",
    "plots in Hyderabad",
    "site visit Hyderabad",
    "property guidance Telangana",
    "real estate consultation Hyderabad",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BRAND.siteUrl,
    siteName: BRAND.name,
    title: "ISHA REALESTATE | Explore Properties. Find Your Place.",
    description:
      "Discover property opportunities with guidance and a personal approach from ISHA REALESTATE in Hyderabad, Telangana.",
    images: [
      {
        url: "/images/hyderabad-open-plots.jpg",
        width: 1200,
        height: 630,
        alt: "ISHA REALESTATE — illustrative Indian regional landscape with open fields and an approach road",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ISHA REALESTATE | Explore Properties. Find Your Place.",
    description:
      "Discover property opportunities with guidance and a personal approach from ISHA REALESTATE in Hyderabad, Telangana.",
    images: ["/images/hyderabad-open-plots.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
  category: "real estate",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-white text-charcoal antialiased">
        <Header />
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
