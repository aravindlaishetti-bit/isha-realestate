import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Users,
  MessageSquare,
  CalendarDays,
  Plus,
  Eye,
  UserPlus,
  Clock3,
} from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdminPage } from "@/lib/auth/admin";
import { getCustomerAdminClient } from "@/lib/customer/supabase";
import { formatDateTime, statusLabel } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

async function safeCount(
  supabase: SupabaseClient,
  table: string,
  filters: Array<{ column: string; value: string | string[] }> = []
): Promise<number> {
  try {
    let query = supabase.from(table).select("*", { count: "exact", head: true });

    for (const filter of filters) {
      if (Array.isArray(filter.value)) {
        query = query.in(filter.column, filter.value);
      } else {
        query = query.eq(filter.column, filter.value);
      }
    }

    const { count, error } = await query;
    return error ? 0 : count ?? 0;
  } catch {
    return 0;
  }
}

function StatCard({
  label,
  value,
  icon: Icon,
  href,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group bg-white border border-line rounded-xl p-5 hover:border-gold hover:shadow-sm transition-all"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          {label}
        </p>
        <span className="w-9 h-9 rounded-lg bg-surface border border-line flex items-center justify-center">
          <Icon className="w-4 h-4 text-gold-text" />
        </span>
      </div>
      <div className="flex items-end justify-between mt-4">
        <p className="text-3xl font-semibold text-charcoal tabular-nums">{value}</p>
        <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-gold-text" />
      </div>
    </Link>
  );
}

type Activity = {
  id: string;
  title: string;
  detail: string;
  date: string;
  type: "customer" | "lead" | "visit";
  href: string;
};

export default async function AdminDashboardPage() {
  const { supabase } = await requireAdminPage("/admin/dashboard");

  const today = new Date().toISOString().slice(0, 10);

  const [
    propertyCount,
    enquiryCount,
    contactCount,
    upcomingVisits,
    customerResult,
    recentEnquiriesResult,
    recentContactsResult,
    recentVisitsResult,
    recentCustomersResult,
  ] = await Promise.all([
    safeCount(supabase, "properties"),
    safeCount(supabase, "enquiries", [
      { column: "status", value: ["new", "New"] },
    ]),
    safeCount(supabase, "contact_messages", [
      { column: "status", value: ["new", "New"] },
    ]),
    (async () => {
      try {
        const { count, error } = await supabase
          .from("site_visit_requests")
          .select("*", { count: "exact", head: true })
          .gte("preferred_date", today)
          .in("status", ["new", "confirmed", "New", "Confirmed"]);
        return error ? 0 : count ?? 0;
      } catch {
        return 0;
      }
    })(),
    (async () => {
      try {
        const client = getCustomerAdminClient();
        const [countResult, listResult] = await Promise.all([
          client.from("customer_profiles").select("*", { count: "exact", head: true }),
          client
            .from("customer_profiles")
            .select("id, full_name, phone, created_at")
            .order("created_at", { ascending: false })
            .limit(5),
        ]);
        return {
          count: countResult.error ? 0 : countResult.count ?? 0,
          rows: listResult.error ? [] : listResult.data ?? [],
        };
      } catch {
        return { count: 0, rows: [] };
      }
    })(),
    supabase
      .from("enquiries")
      .select("id, name, phone, intent, location, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("contact_messages")
      .select("id, name, phone, subject, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("site_visit_requests")
      .select("id, customer_name, phone, property, preferred_date, status, created_at")
      .gte("preferred_date", today)
      .in("status", ["new", "confirmed", "New", "Confirmed"])
      .order("preferred_date", { ascending: true })
      .limit(5),
    getCustomerAdminClient()
      .from("customer_profiles")
      .select("id, full_name, phone, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const newLeads = enquiryCount + contactCount;

  const activities: Activity[] = [
    ...(recentCustomersResult.data ?? []).map((row) => ({
      id: `customer-${row.id}`,
      title: row.full_name,
      detail: `Registered customer · ${row.phone}`,
      date: row.created_at,
      type: "customer" as const,
      href: "/admin/customers",
    })),
    ...((recentEnquiriesResult.data ?? []).map((row) => ({
      id: `enquiry-${row.id}`,
      title: row.name || "Website enquiry",
      detail: `${row.intent || "Enquiry"} · ${row.phone || row.location || "No contact details"}`,
      date: row.created_at,
      type: "lead" as const,
      href: "/admin/enquiries",
    }))),
    ...((recentContactsResult.data ?? []).map((row) => ({
      id: `contact-${row.id}`,
      title: row.name || "Contact message",
      detail: `${row.subject || "Website contact"} · ${row.phone || "Contact request"}`,
      date: row.created_at,
      type: "lead" as const,
      href: "/admin/enquiries",
    }))),
    ...((recentVisitsResult.data ?? []).map((row) => ({
      id: `visit-${row.id}`,
      title: row.customer_name,
      detail: `Site visit · ${row.property || "Property not specified"} · ${row.preferred_date}`,
      date: row.created_at,
      type: "visit" as const,
      href: "/admin/site-visits",
    }))),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);

  const quickActions = [
    {
      label: "Add Property",
      description: "Create a new listing",
      href: "/admin/properties/new",
      icon: Plus,
    },
    {
      label: "View New Leads",
      description: "Follow up with customers",
      href: "/admin/enquiries",
      icon: MessageSquare,
    },
    {
      label: "Schedule Site Visit",
      description: "Manage visit requests",
      href: "/admin/site-visits",
      icon: CalendarDays,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Management Overview</p>
          <h1 className="font-serif-display text-3xl sm:text-4xl text-charcoal">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-muted">
            Your real-time business overview at a glance.
          </p>
        </div>
        <p className="text-xs text-muted">
          Updated {new Date().toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
      </div>

      <section>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Total Properties" value={propertyCount} icon={Building2} href="/admin/properties" />
          <StatCard label="Registered Customers" value={customerResult.count} icon={Users} href="/admin/customers" />
          <StatCard label="New Leads" value={newLeads} icon={MessageSquare} href="/admin/enquiries" />
          <StatCard label="Upcoming Site Visits" value={upcomingVisits} icon={CalendarDays} href="/admin/site-visits" />
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-charcoal">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-3 bg-white border border-line rounded-xl p-4 hover:border-gold transition-colors"
              >
                <span className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-gold-text" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-charcoal">{action.label}</span>
                  <span className="block text-xs text-muted mt-1">{action.description}</span>
                </span>
                <ArrowUpRight className="w-4 h-4 text-muted shrink-0" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-line">
          <div>
            <h2 className="text-sm font-semibold text-charcoal">Recent Activity</h2>
            <p className="text-xs text-muted mt-1">Latest customer registrations, leads and site visit requests.</p>
          </div>
          <Clock3 className="w-4 h-4 text-muted" />
        </div>

        {activities.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Eye className="w-7 h-7 text-muted mx-auto mb-3" />
            <p className="text-sm font-medium text-charcoal">No recent activity</p>
            <p className="text-xs text-muted mt-1">New website activity will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {activities.map((activity) => (
              <Link
                key={activity.id}
                href={activity.href}
                className="flex items-center gap-3 px-5 py-4 hover:bg-surface/50 transition-colors"
              >
                <span className="w-9 h-9 rounded-full bg-surface flex items-center justify-center shrink-0">
                  {activity.type === "customer" ? (
                    <UserPlus className="w-4 h-4 text-gold-text" />
                  ) : activity.type === "visit" ? (
                    <CalendarDays className="w-4 h-4 text-gold-text" />
                  ) : (
                    <MessageSquare className="w-4 h-4 text-gold-text" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-charcoal truncate">{activity.title}</span>
                  <span className="block text-xs text-muted mt-1 truncate">{activity.detail}</span>
                </span>
                <span className="text-right shrink-0">
                  <span className="block text-[0.65rem] uppercase tracking-wider text-muted">
                    {activity.type === "customer" ? "Customer" : activity.type === "visit" ? "Site Visit" : "Lead"}
                  </span>
                  <span className="block text-xs text-muted mt-1">{formatDateTime(activity.date)}</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
