import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | ISHA REALESTATE Admin",
  },
  robots: { index: false, follow: false },
};

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdminPage();

  return <AdminShell userEmail={user.email ?? "Admin"}>{children}</AdminShell>;
}
