import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { PropertyForm } from "@/components/admin/PropertyForm";

export const metadata: Metadata = { title: "Add Property" };

export default async function NewPropertyPage() {
  await requireAdminPage("/admin/properties/new");
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-3 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
          Property Management
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl text-charcoal">Add Property</h1>
        <p className="mt-3 text-[0.92rem] text-muted max-w-2xl">
          Create a new property listing. Save as draft to review privately, or publish when it&apos;s ready for the website.
        </p>
      </div>
      <PropertyForm mode="create" />
    </div>
  );
}
