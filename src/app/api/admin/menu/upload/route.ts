import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { adminGuard, jsonError, serverError } from "@/lib/api";
import { hasSupabaseAdminConfig } from "@/lib/data";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const unauthorized = await adminGuard();
  if (unauthorized) return unauthorized;

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!(file instanceof File)) return jsonError("Choose an image to upload.");
  const extension = ALLOWED_TYPES[file.type];
  if (!extension) return jsonError("Use a JPG, PNG, WebP or AVIF image.");
  if (file.size > MAX_BYTES) return jsonError("Images must be under 5 MB.");

  const filename = `${crypto.randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    if (hasSupabaseAdminConfig()) {
      const bucket = process.env.SUPABASE_MENU_BUCKET || "menu-images";
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { persistSession: false } },
      );
      const key = `menu/${filename}`;
      const { error } = await supabase.storage
        .from(bucket)
        .upload(key, buffer, { contentType: file.type, upsert: false });
      if (error) {
        return jsonError(
          `Upload failed: ${error.message}. Check that the "${bucket}" storage bucket exists and is public.`,
          500,
        );
      }
      const { data } = supabase.storage.from(bucket).getPublicUrl(key);
      return NextResponse.json({ url: data.publicUrl });
    }

    // Local development fallback. Vercel's filesystem is read-only, so
    // production uploads require Supabase Storage.
    const directory = path.join(process.cwd(), "public", "uploads", "menu");
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(path.join(directory, filename), buffer);
    return NextResponse.json({ url: `/uploads/menu/${filename}` });
  } catch (error) {
    return serverError("upload image", error);
  }
}
