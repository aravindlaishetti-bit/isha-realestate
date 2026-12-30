export type EnquiryStatus = "new" | "contacted" | "qualified" | "closed";
export type ContactStatus = "new" | "read" | "replied" | "closed";
export type SiteVisitStatus = "new" | "confirmed" | "completed" | "cancelled";

export interface EnquiryRow {
  id: string | number;
  intent: string | null;
  name: string | null;
  phone: string | null;
  email?: string | null;
  location: string | null;
  land_type: string | null;
  size: string | number | null;
  budget: string | number | null;
  message: string | null;
  status: string | null;
  admin_notes?: string | null;
  attachments?: string[] | null;
  created_at: string | null;
}

export interface ContactMessageRow {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  subject: string | null;
  message: string;
  status: string;
  admin_notes?: string | null;
  created_at: string;
}

export interface SiteVisitRow {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  property: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  message: string | null;
  status: string;
  admin_notes?: string | null;
  created_at: string;
}

export interface ChatbotConversationRow {
  id: string;
  session_id: string;
  user_id: string | null;
  visitor_label: string | null;
  last_message_at: string;
  created_at: string;
  chatbot_messages?: Array<{ count: number }> | null;
}

export interface ChatbotMessageRow {
  id: string;
  conversation_id: string;
  sender: "user" | "bot";
  content: string;
  metadata?: Record<string, unknown> | null;
  created_at: string;
}

export interface AdminPropertyImageRow {
  id: string;
  property_id: string;
  image_url: string;
  storage_path: string | null;
  alt_text: string | null;
  sort_order: number;
  created_at: string;
}

export interface AdminPropertyRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  location: string;
  address: string | null;
  price: number | string | null;
  land_size: string | null;
  land_type: string;
  availability_status: string;
  publication_status: string;
  featured: boolean;
  highlights: string[] | null;
  created_at: string;
  updated_at: string;
  property_images?: AdminPropertyImageRow[] | null;
}

export interface SiteSettingsRow {
  id: number;
  business_phone: string | null;
  whatsapp_number: string | null;
  business_email: string | null;
  instagram_url: string | null;
  tagline: string | null;
  location_text: string | null;
  notification_email?: string | null;
  private_notes?: string | null;
  updated_at: string | null;
}
