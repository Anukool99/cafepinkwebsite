/**
 * Seed a Supabase project with the café's launch content.
 *
 *   1. Run supabase/schema.sql in the Supabase SQL editor.
 *   2. Put NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 *   3. npm run db:seed
 *
 * Safe to re-run: existing rows with the same IDs are updated in place.
 */
import { createClient } from "@supabase/supabase-js";
import { loadEnvConfig } from "@next/env";

import {
  defaultCategories,
  defaultMenuItems,
  defaultSettings,
} from "../src/lib/config/defaults";

loadEnvConfig(process.cwd());

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n" +
      "Add them to .env.local, then run `npm run db:seed` again.",
  );
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  const settings = await supabase
    .from("cafe_settings")
    .upsert({ id: 1, data: defaultSettings })
    .select("id");
  if (settings.error) throw new Error(`Settings: ${settings.error.message}`);

  const categories = await supabase.from("menu_categories").upsert(
    defaultCategories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      sort_order: category.sortOrder,
      is_active: category.isActive,
    })),
  );
  if (categories.error) throw new Error(`Categories: ${categories.error.message}`);

  const items = await supabase.from("menu_items").upsert(
    defaultMenuItems.map((item) => ({
      id: item.id,
      category_id: item.categoryId,
      name: item.name,
      description: item.description,
      price: item.price,
      image_url: item.imageUrl,
      is_vegetarian: item.isVegetarian,
      is_featured: item.isFeatured,
      is_available: item.isAvailable,
      sort_order: item.sortOrder,
    })),
  );
  if (items.error) throw new Error(`Menu items: ${items.error.message}`);

  console.log(
    `Seeded ${defaultCategories.length} categories, ${defaultMenuItems.length} dishes and the café settings.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
