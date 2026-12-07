import "server-only";

import { NextResponse } from "next/server";
import type { ZodError } from "zod";

import { getAdminSession } from "@/lib/auth";

export async function adminGuard(): Promise<NextResponse | null> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "You need to sign in again." }, { status: 401 });
  }
  return null;
}

export function zodErrorResponse(error: ZodError): NextResponse {
  return NextResponse.json(
    {
      error: error.issues[0]?.message ?? "Please check the values you entered.",
      issues: error.flatten().fieldErrors,
    },
    { status: 400 },
  );
}

export function serverError(context: string, error: unknown): NextResponse {
  console.error(`[admin] ${context}`, error);
  return NextResponse.json(
    {
      error:
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
    },
    { status: 500 },
  );
}

export function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}
