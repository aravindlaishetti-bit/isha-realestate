import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth/admin";
import { PropertyForm } from "@/components/admin/PropertyForm";
import type { AdminPropertyRow } from "@/lib/types/admin";

export const metadata: Metadata = { title: "Edit Property" };
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditPropertyPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase } = await requireAdminPage(`/admin/properties/${id}/edit`);

  let initialNotice: string | null = null;
  if (sp.imageWarning === "1") {
    initialNotice = "Property saved, but some photos could not be uploaded. Please re-add them below.";
  } else if (sp.saved === "1") {
    initialNotice = "Property saved successfully.";
  }

  const { data, error } = await supabase
    .from("properties")
    .select("*, property_images(*)")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  const row = data as unknown as AdminPropertyRow;
  const images = Array.isArray(row.property_images)
    ? [...row.property_images].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-3 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
          Property Management
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl text-charcoal">Edit Property</h1>
        <p className="mt-3 text-[0.92rem] text-muted max-w-2xl">
          Update listing details, images, publication status, and availability.
        </p>
      </div>
      <PropertyForm
        mode="edit"
        propertyId={id}
        initial={row}
        initialImages={images}
        initialNotice={initialNotice}
      />
    </div>
  );
}
