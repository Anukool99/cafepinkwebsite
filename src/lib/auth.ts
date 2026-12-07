import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { redirect } from "next/navigation";

import { hasSupabaseAuthConfig } from "@/lib/data";
import type { AdminSession } from "@/lib/types";

const COOKIE_NAME = "cafepink_admin";
const COOKIE_MAX_AGE = 60 * 60 * 12;
const LOCAL_MODE = !hasSupabaseAuthConfig();

function secret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "cafe-pink-local-development-secret"
  );
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

function createLocalToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + COOKIE_MAX_AGE * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function verifyLocalToken(token: string): AdminSession | null {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = Buffer.from(sign(payload));
  const provided = Buffer.from(signature);
  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      email?: string;
      exp?: number;
    };
    if (!data.email || !data.exp || data.exp < Date.now()) return null;
    return { email: data.email, provider: "local" };
  } catch {
    return null;
  }
}

function isEmailAllowed(email: string): boolean {
  const allowlist = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  if (allowlist.length === 0) return true;
  return allowlist.includes(email.toLowerCase());
}

export function localAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || "admin@cafepink.in",
    password:
      process.env.ADMIN_PASSWORD ||
      (process.env.NODE_ENV === "production" ? "" : "cafepink"),
  };
}

export function isLocalAuthMode(): boolean {
  return LOCAL_MODE;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();

  const localToken = cookieStore.get(COOKIE_NAME)?.value;
  if (localToken) {
    const session = verifyLocalToken(localToken);
    if (session) return session;
  }

  if (!hasSupabaseAuthConfig()) return null;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component — safe to ignore.
          }
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) return null;
  if (!isEmailAllowed(user.email)) return null;
  return { email: user.email, provider: "supabase" };
}

export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function signInAdmin(
  email: string,
  password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (LOCAL_MODE) {
    const credentials = localAdminCredentials();
    if (!credentials.password) {
      return { ok: false, error: "Admin login is not configured. Set ADMIN_PASSWORD." };
    }
    const emailMatches = email.trim().toLowerCase() === credentials.email.toLowerCase();
    const passwordMatches = password === credentials.password;
    if (!emailMatches || !passwordMatches) {
      return { ok: false, error: "Incorrect email or password." };
    }

    const cookieStore = await cookies();
    const requestHeaders = await headers();
    const host = requestHeaders.get("host") ?? "";
    const isLocalHost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host);
    const forwardedProto = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const secure = forwardedProto
      ? forwardedProto === "https"
      : !isLocalHost && process.env.NODE_ENV === "production";

    cookieStore.set(COOKIE_NAME, createLocalToken(credentials.email), {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: COOKIE_MAX_AGE,
    });
    return { ok: true };
  }

  if (!isEmailAllowed(email)) {
    return { ok: false, error: "This account is not allowed to access the dashboard." };
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        },
      },
    },
  );

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function signOutAdmin(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);

  if (!hasSupabaseAuthConfig()) return;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        },
      },
    },
  );

  await supabase.auth.signOut();
}
