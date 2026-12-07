import { NextResponse } from "next/server";

import { adminGuard, jsonError, serverError, zodErrorResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { categoryPatchSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await adminGuard();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const parsed = categoryPatchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const store = getStore();
    if (parsed.data.slug) {
      const existing = await store.listCategories(true);
      if (existing.some((category) => category.slug === parsed.data.slug && category.id !== id)) {
        return jsonError("Another category already uses that slug.");
      }
    }
    const category = await store.updateCategory(id, parsed.data);
    return NextResponse.json({ category });
  } catch (error) {
    return serverError("update category", error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await adminGuard();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  try {
    const store = getStore();
    const items = await store.listMenuItems(false);
    const itemCount = items.filter((item) => item.categoryId === id).length;
    if (itemCount > 0) {
      return jsonError(
        `This category still has ${itemCount} item${itemCount === 1 ? "" : "s"}. Move or delete them first.`,
        409,
      );
    }
    await store.deleteCategory(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError("delete category", error);
  }
}
