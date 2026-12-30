"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/Footer";

interface HomeOnlyFooterProps {
  email?: string;
  emailHref?: string;
  instagramUrl?: string;
  phoneHref?: string;
  phoneDisplay?: string;
  whatsappHref?: string;
  whatsappDisplay?: string;
  location?: string;
}

export function HomeOnlyFooter(props: HomeOnlyFooterProps) {
  const pathname = usePathname();

  if (pathname !== "/") return null;

  return <Footer {...props} />;
}
