import { NextResponse } from "next/server";

import { adminGuard, jsonError, serverError, zodErrorResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { menuItemSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const unauthorized = await adminGuard();
  if (unauthorized) return unauthorized;

  const parsed = menuItemSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const store = getStore();
    const categories = await store.listCategories(true);
    if (!categories.some((category) => category.id === parsed.data.categoryId)) {
      return jsonError("Choose a valid category.");
    }

    const items = await store.listMenuItems(false);
    const sortOrder =
      parsed.data.sortOrder ||
      items.filter((item) => item.categoryId === parsed.data.categoryId).length;

    const item = await store.createMenuItem({ ...parsed.data, sortOrder });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return serverError("create menu item", error);
  }
}
