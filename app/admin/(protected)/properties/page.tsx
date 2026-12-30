import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminPropertiesTable } from "@/components/admin/AdminPropertiesTable";
import type { AdminPropertyRow } from "@/lib/types/admin";

export const metadata: Metadata = { title: "Properties" };
export const dynamic = "force-dynamic";

export default async function AdminPropertiesPage() {
  const { supabase } = await requireAdminPage("/admin/properties");

  const { data, error } = await supabase
    .from("properties")
    .select("id,title,slug,location,land_type,price,land_size,availability_status,publication_status,featured,created_at,updated_at,property_images(id,image_url,sort_order)")
    .order("created_at", { ascending: false });

  const missing =
    error &&
    (["PGRST205", "42P01", "PGRST200"].includes(error.code ?? "") ||
      /does not exist/i.test(error.message ?? ""));

  const properties = ((data ?? []) as unknown as AdminPropertyRow[]).map((p) => ({
    ...p,
    property_images: Array.isArray(p.property_images)
      ? [...p.property_images].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      : [],
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="eyebrow mb-3 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
            Property Management
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-charcoal">Properties</h1>
          <p className="mt-3 text-[0.92rem] text-muted max-w-2xl">
            Add, edit, publish, unpublish, or remove property listings. Published properties appear on the public website automatically.
          </p>
        </div>
        <Link href="/admin/properties/new" className="btn-primary self-start">
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          Add Property
        </Link>
      </div>

      {missing ? (
        <div className="border border-gold/40 bg-gold-soft/50 p-6 text-[0.92rem] leading-[1.8] text-navy">
          <p className="font-semibold mb-1">Properties table not found</p>
          <p className="text-muted">
            Run the SQL migration in <code className="bg-white px-1.5 py-0.5 border border-line">supabase/migrations/20261229000000_isha_platform_setup.sql</code> from the Supabase Dashboard SQL Editor, then refresh.
          </p>
        </div>
      ) : error ? (
        <div className="border border-error/30 bg-white p-6 text-[0.92rem] text-error">
          Could not load properties. Please refresh or check your Supabase connection.
        </div>
      ) : (
        <AdminPropertiesTable initialProperties={properties} />
      )}
    </div>
  );
}
