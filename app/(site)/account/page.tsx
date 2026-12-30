import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ClipboardList, ShoppingCart, Tag, CalendarCheck } from "lucide-react";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/customer/session";
import { getCustomerAdminClient } from "@/lib/customer/supabase";
import { AccountSignOutButton } from "@/components/auth/AccountSignOutButton";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Account | ISHA Real Estate",
  robots: { index: false, follow: false },
};

function formatDate(value: string | null) {
  if (!value) return "Date not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not available";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusStyle(status: string | null) {
  const value = (status ?? "new").toLowerCase();

  if (["completed", "approved", "closed", "visited"].includes(value)) {
    return "bg-green-50 text-green-700 border-green-200";
  }

  if (["rejected", "cancelled"].includes(value)) {
    return "bg-red-50 text-red-700 border-red-200";
  }

  return "bg-amber-50 text-amber-700 border-amber-200";
}

function StatusBadge({ status }: { status: string | null }) {
  const label = status || "New";

  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyle(status)}`}>
      {label.replace(/[_-]/g, " ")}
    </span>
  );
}

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ registered?: string }> }) {
  const params = await searchParams;
  const justRegistered = params.registered === "1";
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const customer = verifyCustomerSessionToken(token);

  if (!customer) redirect("/login?next=/account");

  let enquiries: Array<{
    id: string;
    intent: string | null;
    location: string | null;
    land_type: string | null;
    size: string | null;
    budget: string | null;
    message: string | null;
    status: string | null;
    created_at: string | null;
  }> = [];

  let visits: Array<{
    id: string;
    property: string | null;
    preferred_date: string | null;
    preferred_time: string | null;
    message: string | null;
    status: string | null;
    created_at: string | null;
  }> = [];

  let activityError = false;

  try {
    const supabase = getCustomerAdminClient();

    const [enquiryResult, visitResult] = await Promise.all([
      supabase
        .from("enquiries")
        .select("id,intent,location,land_type,size,budget,message,status,created_at")
        .eq("customer_id", customer.id)
        .order("created_at", { ascending: false })
        .limit(20),

      supabase
        .from("site_visit_requests")
        .select("id,property,preferred_date,preferred_time,message,status,created_at")
        .eq("customer_id", customer.id)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    if (enquiryResult.error || visitResult.error) {
      console.error(
        "Customer dashboard activity fetch failed:",
        enquiryResult.error?.message,
        visitResult.error?.message
      );
      activityError = true;
    } else {
      enquiries = enquiryResult.data ?? [];
      visits = visitResult.data ?? [];
    }
  } catch (error) {
    console.error("Customer dashboard failed:", error);
    activityError = true;
  }

  const buyCount = enquiries.filter((item) => item.intent === "buy").length;
  const sellCount = enquiries.filter((item) => item.intent === "sell").length;

  return (
    <main className="min-h-screen bg-gray-50 py-10 sm:py-14">
      <div className="container mx-auto max-w-6xl px-4">

        {justRegistered && (
          <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" aria-hidden="true" />
            <div>
              <p className="font-bold">Registration successful!</p>
              <p className="mt-1">Welcome to ISHA Real Estate. Your customer account is ready.</p>
            </div>
          </div>
        )}

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="text-sm font-medium text-gray-500">
                ISHA REAL ESTATE | CUSTOMER PORTAL
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
                Welcome, {customer.fullName}
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Manage your property enquiries and site visit requests.
              </p>
              <p className="mt-3 text-sm text-gray-500">
                Mobile: <span className="font-semibold text-gray-800">{customer.phone}</span>
              </p>
            </div>

            <AccountSignOutButton />
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-sm text-gray-500"><ClipboardList className="h-4 w-4 text-gray-400" />Total Enquiries</p>
            <p className="mt-2 text-3xl font-bold text-gray-950">{enquiries.length}</p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-sm text-gray-500"><ShoppingCart className="h-4 w-4 text-gray-400" />Buy Enquiries</p>
            <p className="mt-2 text-3xl font-bold text-gray-950">{buyCount}</p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-sm text-gray-500"><Tag className="h-4 w-4 text-gray-400" />Sell Enquiries</p>
            <p className="mt-2 text-3xl font-bold text-gray-950">{sellCount}</p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-sm text-gray-500"><CalendarCheck className="h-4 w-4 text-gray-400" />Site Visit Requests</p>
            <p className="mt-2 text-3xl font-bold text-gray-950">{visits.length}</p>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-950">My Property Enquiries</h2>
              <p className="mt-1 text-sm text-gray-500">
                Track the buy and sell enquiries submitted from your account.
              </p>
            </div>
            <Link href="/buy-land#buy-enquiry" className="btn-primary">
              New Enquiry
            </Link>
          </div>

          {activityError ? (
            <p className="mt-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
              We could not load your activity right now. Please refresh the page later.
            </p>
          ) : enquiries.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-gray-300 px-5 py-10 text-center">
              <h3 className="font-semibold text-gray-900">No enquiries yet</h3>
              <p className="mt-2 text-sm text-gray-500">
                Your property enquiries will appear here after you submit them while signed in.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link href="/lands" className="btn-primary">Explore Lands</Link>
                <Link href="/sell-land#sell-enquiry" className="btn-secondary">Sell Your Land</Link>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {enquiries.map((item) => (
                <article key={item.id} className="rounded-xl border border-gray-200 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                        {item.intent === "sell" ? "Land selling enquiry" : "Land buying enquiry"}
                      </span>
                      <h3 className="mt-1 font-semibold text-gray-950">
                        {item.location || "Property enquiry"}
                      </h3>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <p className="text-gray-500">Land Type</p>
                      <p className="mt-1 font-medium text-gray-900">{item.land_type || "Not specified"}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Size</p>
                      <p className="mt-1 font-medium text-gray-900">{item.size || "Not specified"}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">
                        {item.intent === "sell" ? "Expected Price" : "Budget"}
                      </p>
                      <p className="mt-1 font-medium text-gray-900">{item.budget || "Not specified"}</p>
                    </div>
                  </div>

                  {item.message && (
                    <p className="mt-4 whitespace-pre-line text-sm leading-6 text-gray-600">
                      {item.message}
                    </p>
                  )}

                  <p className="mt-4 text-xs text-gray-400">
                    Submitted: {formatDate(item.created_at)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-gray-950">My Site Visit Requests</h2>
            <p className="mt-1 text-sm text-gray-500">
              View the site visits you have requested.
            </p>
          </div>

          {activityError ? (
            <p className="mt-6 text-sm text-gray-500">
              Site visit information is temporarily unavailable.
            </p>
          ) : visits.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-gray-300 px-5 py-8 text-center">
              <p className="font-semibold text-gray-900">No site visits requested</p>
              <p className="mt-2 text-sm text-gray-500">
                Your site visit requests will appear here.
              </p>
              <Link href="/lands" className="btn-primary mt-5 inline-flex">
                Explore Properties
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {visits.map((visit) => (
                <article key={visit.id} className="rounded-xl border border-gray-200 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-semibold text-gray-950">
                      {visit.property || "Property site visit"}
                    </h3>
                    <StatusBadge status={visit.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm text-gray-600">
                    <p>
                      <span className="text-gray-500">Preferred date: </span>
                      {formatDate(visit.preferred_date)}
                    </p>
                    {visit.preferred_time && (
                      <p>
                        <span className="text-gray-500">Preferred time: </span>
                        {visit.preferred_time}
                      </p>
                    )}
                  </div>

                  {visit.message && (
                    <p className="mt-3 whitespace-pre-line text-sm text-gray-600">
                      {visit.message}
                    </p>
                  )}

                  <p className="mt-3 text-xs text-gray-400">
                    Requested: {formatDate(visit.created_at)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-bold text-gray-950">Explore ISHA Real Estate</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/lands" className="btn-primary">Explore Lands</Link>
            <Link href="/buy-land#buy-enquiry" className="btn-secondary">Buy Land</Link>
            <Link href="/sell-land#sell-enquiry" className="btn-secondary">Sell Land</Link>
            <Link href="/contact" className="btn-secondary">Contact Us</Link>
          </div>
        </section>

      </div>
    </main>
  );
}
