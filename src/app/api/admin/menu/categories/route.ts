import { NextResponse } from "next/server";

import { adminGuard, jsonError, serverError, zodErrorResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { categorySchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const unauthorized = await adminGuard();
  if (unauthorized) return unauthorized;

  const parsed = categorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const store = getStore();
    const existing = await store.listCategories(true);
    if (existing.some((category) => category.slug === parsed.data.slug)) {
      return jsonError("A category with that slug already exists.");
    }
    const sortOrder =
      parsed.data.sortOrder ||
      existing.reduce((max, category) => Math.max(max, category.sortOrder), -1) + 1;

    const category = await store.createCategory({ ...parsed.data, sortOrder });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return serverError("create category", error);
  }
}
