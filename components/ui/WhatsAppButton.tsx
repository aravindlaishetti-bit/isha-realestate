import { MessageCircle } from "lucide-react";
import { DEFAULT_WHATSAPP_HREF, DEFAULT_WHATSAPP_MESSAGE, buildWhatsAppLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface WhatsAppButtonProps {
  label?: string;
  message?: string;
  href?: string;
  whatsappNumber?: string;
  className?: string;
  showIcon?: boolean;
  variant?: "secondary" | "primary" | "outline" | "outline-light";
}

const VARIANT_CLASS = {
  secondary: "btn-whatsapp",
  primary: "btn-primary",
  outline: "btn-outline",
  "outline-light": "btn-outline-light",
} as const;

export function WhatsAppButton({
  label = "WhatsApp Us",
  message,
  href: hrefOverride,
  whatsappNumber,
  className,
  showIcon = true,
  variant = "secondary",
}: WhatsAppButtonProps) {
  const href =
    hrefOverride ??
    (whatsappNumber
      ? buildWhatsAppLink(message ?? DEFAULT_WHATSAPP_MESSAGE, whatsappNumber)
      : message
        ? buildWhatsAppLink(message)
        : DEFAULT_WHATSAPP_HREF);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with ISHA REALESTATE on WhatsApp (opens in a new tab)"
      className={cn(VARIANT_CLASS[variant], className)}
    >
      {showIcon && <MessageCircle className="w-4 h-4" aria-hidden="true" />}
      {label}
    </a>
  );
}
