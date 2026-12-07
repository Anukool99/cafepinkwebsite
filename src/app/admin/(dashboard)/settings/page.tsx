import { SettingsForm } from "@/components/admin/settings-form";
import { getStore, hasSupabaseAdminConfig } from "@/lib/data";
import { isWhatsAppConfigured } from "@/lib/whatsapp";

export const metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const settings = await getStore().getSettings();

  return (
    <SettingsForm
      settings={settings}
      mode={hasSupabaseAdminConfig() ? "supabase" : "local"}
      whatsappConfigured={isWhatsAppConfigured()}
    />
  );
}
