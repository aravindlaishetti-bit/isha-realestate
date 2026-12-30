import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminSiteVisitsManager } from "@/components/admin/AdminSiteVisitsManager";
import { AdminSetupNotice } from "@/components/admin/AdminUi";
import type { SiteVisitRow } from "@/lib/types/admin";

export const metadata: Metadata = { title: "Site Visit Requests" };
export const dynamic = "force-dynamic";

export default async function AdminSiteVisitsPage() {
  const { supabase } = await requireAdminPage("/admin/site-visits");

  const { data, error } = await supabase
    .from("site_visit_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);

  const missing =
    error &&
    (["PGRST205", "42P01", "PGRST200"].includes(error.code ?? "") ||
      /does not exist/i.test(error.message ?? ""));

  const rows = ((data ?? []) as unknown as SiteVisitRow[]).map((r) => ({
    ...r,
    status: (r.status || "new").toLowerCase(),
    admin_notes: r.admin_notes ?? null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-3 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
          Property Visits
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl text-charcoal">Site Visit Requests</h1>
        <p className="mt-3 text-[0.92rem] text-muted max-w-2xl">
          Customers&apos; preferred property, date and time for site visits. Confirm schedules and follow up directly on WhatsApp.
        </p>
      </div>
      {missing ? (
        <AdminSetupNotice />
      ) : error ? (
        <div className="border border-error/30 bg-white p-6 text-[0.92rem] text-error">
          Could not load site visit requests. Please refresh or verify your database setup.
        </div>
      ) : (
        <AdminSiteVisitsManager initialRows={rows} />
      )}
    </div>
  );
}
