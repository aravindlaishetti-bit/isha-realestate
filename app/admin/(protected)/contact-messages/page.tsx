import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminContactManager } from "@/components/admin/AdminContactManager";
import { AdminSetupNotice } from "@/components/admin/AdminUi";
import type { ContactMessageRow } from "@/lib/types/admin";

export const metadata: Metadata = { title: "Contact Messages" };
export const dynamic = "force-dynamic";

export default async function AdminContactMessagesPage() {
  const { supabase } = await requireAdminPage("/admin/contact-messages");

  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);

  const missing =
    error &&
    (["PGRST205", "42P01", "PGRST200"].includes(error.code ?? "") ||
      /does not exist/i.test(error.message ?? ""));

  const rows = ((data ?? []) as unknown as ContactMessageRow[]).map((r) => ({
    ...r,
    status: (r.status || "new").toLowerCase(),
    admin_notes: r.admin_notes ?? null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-3 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
          General Contact
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl text-charcoal">Contact Messages</h1>
        <p className="mt-3 text-[0.92rem] text-muted max-w-2xl">
          Messages sent through the Contact page form. View details, manage statuses, add internal notes, and reply via WhatsApp or email.
        </p>
      </div>
      {missing ? (
        <AdminSetupNotice />
      ) : error ? (
        <div className="border border-error/30 bg-white p-6 text-[0.92rem] text-error">
          Could not load contact messages. Please refresh or verify your database setup.
        </div>
      ) : (
        <AdminContactManager initialRows={rows} />
      )}
    </div>
  );
}
