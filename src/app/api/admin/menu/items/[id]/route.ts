import { NextResponse } from "next/server";

import { adminGuard, serverError, zodErrorResponse } from "@/lib/api";
import { getStore } from "@/lib/data";
import { menuItemPatchSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await adminGuard();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const parsed = menuItemPatchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return zodErrorResponse(parsed.error);

  try {
    const item = await getStore().updateMenuItem(id, parsed.data);
    return NextResponse.json({ item });
  } catch (error) {
    return serverError("update menu item", error);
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
    await getStore().deleteMenuItem(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError("delete menu item", error);
  }
}
