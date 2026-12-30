import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/customer/session";
import { AccountSignOutButton } from "@/components/auth/AccountSignOutButton";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Account | ISHA Real Estate",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AccountPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const customer = verifyCustomerSessionToken(token);

  if (!customer) {
    redirect("/login?next=/account");
  }

  return (
    <main className="container mx-auto max-w-4xl px-4 py-12">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">Welcome back</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              {customer.fullName}
            </h1>
          </div>
          <AccountSignOutButton />
        </div>

        <div className="mt-8 border-t border-gray-200 pt-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Your Profile
          </h2>
          <p className="mt-4 text-sm text-gray-500">Full Name</p>
          <p className="font-medium text-gray-900">{customer.fullName}</p>
          <p className="mt-4 text-sm text-gray-500">Mobile Number</p>
          <p className="font-medium text-gray-900">{customer.phone}</p>
        </div>

        <div className="mt-8 border-t border-gray-200 pt-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Explore Properties
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/lands" className="btn-primary">Explore Lands</Link>
            <Link href="/buy-land#buy-enquiry" className="btn-secondary">Buy Land</Link>
            <Link href="/sell-land#sell-enquiry" className="btn-secondary">Sell Land</Link>
            <Link href="/contact" className="btn-secondary">Contact Us</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
