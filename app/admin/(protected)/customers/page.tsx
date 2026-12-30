import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { getCustomerAdminClient } from "@/lib/customer/supabase";
import { AdminCustomersTable } from "@/components/admin/AdminCustomersTable";

export const metadata: Metadata = { title: "Customers" };
export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  await requireAdminPage("/admin/customers");

  let customers: {
    id: string;
    full_name: string;
    phone: string;
    created_at: string;
  }[] = [];

  let loadError = false;

  try {
    const supabase = getCustomerAdminClient();
    const { data, error } = await supabase
      .from("customer_profiles")
      .select("id, full_name, phone, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[ADMIN CUSTOMERS QUERY ERROR]", error);
      loadError = true;
    } else {
      customers = data ?? [];
    }
  } catch (error) {
    console.error("[ADMIN CUSTOMERS SERVER ERROR]", error);
    loadError = true;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-3 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
          Customer Management
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl text-charcoal">
          Customers
        </h1>
        <p className="mt-2 text-sm text-muted">
          Registered customers and their contact details.
        </p>
      </div>

      {loadError ? (
        <div className="border border-error/30 bg-white rounded-xl p-5 text-sm text-error">
          Could not load customers. Please verify the server Supabase configuration.
        </div>
      ) : (
        <AdminCustomersTable customers={customers} />
      )}
    </div>
  );
}

