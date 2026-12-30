import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/constants";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: {
    default: "ISHA REALESTATE | Explore Properties. Find Your Place.",
    template: "%s | ISHA REALESTATE",
  },
  description:
    "ISHA REALESTATE offers property buying and selling assistance, site visit coordination, and clear communication in Hyderabad, Telangana and surrounding regions.",
  keywords: [
    "ISHA REALESTATE",
    "buy land Hyderabad",
    "sell land Hyderabad",
    "land properties Telangana",
    "all lands Hyderabad",
    "site visit Hyderabad",
    "property guidance Telangana",
    "clear title guidance Hyderabad",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BRAND.siteUrl,
    siteName: BRAND.name,
    title: "ISHA REALESTATE | Explore Properties. Find Your Place.",
    description:
      "Property buying and selling assistance in Hyderabad, Telangana with a customer-first approach.",
    images: [
      {
        url: "/images/hyderabad-open-plots.jpg",
        width: 1200,
        height: 630,
        alt: "Illustrative Indian regional landscape with open plots and a roadway on the outskirts of Hyderabad",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ISHA REALESTATE | Explore Properties. Find Your Place.",
    description:
      "Property buying and selling assistance in Hyderabad, Telangana.",
    images: ["/images/hyderabad-open-plots.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  category: "real estate",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-white text-charcoal antialiased">
        {children}
      </body>
    </html>
  );
}
