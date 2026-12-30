"use client";

import { useMemo, useState } from "react";
import { Search, Users, Phone } from "lucide-react";

type Customer = {
  id: string;
  full_name: string;
  phone: string;
  created_at: string;
};

export function AdminCustomersTable({ customers }: { customers: Customer[] }) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return customers;

    return customers.filter((customer) =>
      customer.full_name.toLowerCase().includes(query) ||
      customer.phone.includes(query)
    );
  }, [customers, search]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-line rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted font-medium">Total Registered Customers</p>
            <Users className="w-5 h-5 text-gold-text" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-charcoal tabular-nums">
            {customers.length}
          </p>
        </div>

        <div className="bg-white border border-line rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted font-medium">Matching Customers</p>
            <Search className="w-5 h-5 text-gold-text" />
          </div>
          <p className="mt-3 text-3xl font-semibold text-charcoal tabular-nums">
            {filtered.length}
          </p>
        </div>
      </div>

      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-line">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer name or mobile..."
              className="field-input !pl-10"
              aria-label="Search customers"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Users className="w-8 h-8 text-muted mx-auto mb-3" />
            <p className="font-medium text-charcoal">
              {customers.length === 0 ? "No registered customers yet" : "No matching customers"}
            </p>
            <p className="text-sm text-muted mt-1">
              {customers.length === 0
                ? "New customer registrations will appear here."
                : "Try another name or mobile number."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[560px]">
              <thead className="bg-surface text-[0.72rem] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Mobile Number</th>
                  <th className="px-5 py-3 font-semibold">Registered On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-surface/60">
                    <td className="px-5 py-4 text-sm font-medium text-charcoal">
                      {customer.full_name}
                    </td>
                    <td className="px-5 py-4 text-sm text-charcoal">
                      <a href={`tel:${customer.phone}`} className="inline-flex items-center gap-2 hover:text-gold-text">
                        <Phone className="w-3.5 h-3.5" />
                        {customer.phone}
                      </a>
                    </td>
                    <td className="px-5 py-4 text-sm text-muted">
                      {new Date(customer.created_at).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-5 py-3 border-t border-line text-xs text-muted">
          Showing {filtered.length} of {customers.length} customers
        </div>
      </div>
    </div>
  );
}
