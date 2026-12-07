import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { requireAdminPage } from "@/lib/auth";
import { getStore } from "@/lib/data";

export const metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPage();
  const settings = await getStore().getSettings();

  return (
    <div className="min-h-screen bg-[#f4f0e8]">
      <AdminSidebar email={session.email} cafeName={settings.name} />
      <div className="lg:pl-[248px]">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}
