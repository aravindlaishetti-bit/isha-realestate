import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";
import { AdminSetupNotice } from "@/components/admin/AdminUi";
import type { SiteSettingsRow } from "@/lib/types/admin";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const { supabase } = await requireAdminPage("/admin/settings");

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  const missing =
    error &&
    (["PGRST205", "42P01", "PGRST200"].includes(error.code ?? "") ||
      /does not exist/i.test(error.message ?? ""));

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-3 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
          Site Configuration
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl text-charcoal">Settings</h1>
        <p className="mt-3 text-[0.92rem] text-muted max-w-2xl">
          Manage public contact details and business information shown across the website header, footer, contact page, and WhatsApp links.
        </p>
      </div>
      {missing ? (
        <AdminSetupNotice />
      ) : error ? (
        <div className="border border-error/30 bg-white p-6 text-[0.92rem] text-error">
          Could not load settings. Please verify the SQL migration and admin permissions.
        </div>
      ) : (
        <AdminSettingsForm initial={(data as unknown as SiteSettingsRow | null) ?? null} />
      )}
    </div>
  );
}
