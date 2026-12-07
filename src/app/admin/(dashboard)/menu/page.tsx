import { MenuManager } from "@/components/admin/menu-manager";
import { getStore } from "@/lib/data";

export const metadata = {
  title: "Menu",
  robots: { index: false, follow: false },
};

export default async function AdminMenuPage() {
  const store = getStore();
  const [categories, items] = await Promise.all([
    store.listCategories(true),
    store.listMenuItems(false),
  ]);

  return <MenuManager categories={categories} items={items} />;
}
