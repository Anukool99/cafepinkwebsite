import { NextResponse } from "next/server";

import { adminGuard, jsonError, serverError } from "@/lib/api";
import { getStore } from "@/lib/data";

export const dynamic = "force-dynamic";

type Direction = "up" | "down";

export async function POST(request: Request) {
  const unauthorized = await adminGuard();
  if (unauthorized) return unauthorized;

  const body = (await request.json().catch(() => null)) as
    | { type?: "category" | "item"; id?: string; direction?: Direction }
    | null;
  if (!body?.id || !body.type || !["up", "down"].includes(body.direction ?? "")) {
    return jsonError("Invalid reorder request.");
  }

  try {
    const store = getStore();
    const move = body.direction === "up" ? -1 : 1;

    if (body.type === "category") {
      const categories = await store.listCategories(true);
      const index = categories.findIndex((category) => category.id === body.id);
      const neighbour = categories[index + move];
      const current = categories[index];
      if (!current) return jsonError("Category not found.", 404);
      if (!neighbour) return NextResponse.json({ ok: true });

      await Promise.all([
        store.updateCategory(current.id, { sortOrder: neighbour.sortOrder }),
        store.updateCategory(neighbour.id, { sortOrder: current.sortOrder }),
      ]);
      return NextResponse.json({ ok: true });
    }

    const items = await store.listMenuItems(false);
    const current = items.find((item) => item.id === body.id);
    if (!current) return jsonError("Menu item not found.", 404);
    const siblings = items
      .filter((item) => item.categoryId === current.categoryId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const index = siblings.findIndex((item) => item.id === current.id);
    const neighbour = siblings[index + move];
    if (!neighbour) return NextResponse.json({ ok: true });

    await Promise.all([
      store.updateMenuItem(current.id, { sortOrder: neighbour.sortOrder }),
      store.updateMenuItem(neighbour.id, { sortOrder: current.sortOrder }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError("reorder menu", error);
  }
}
