import Image from "next/image";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/site/logo";
import { getAdminSession, isLocalAuthMode, localAdminCredentials } from "@/lib/auth";
import { getStore } from "@/lib/data";
import { images } from "@/lib/config/content";

export const metadata = {
  title: "Staff sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  const settings = await getStore().getSettings();
  const localMode = isLocalAuthMode();
  const demo = localAdminCredentials();
  const showDemo = localMode && process.env.NODE_ENV !== "production";

  return (
    <main className="grid min-h-screen bg-cream lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-espresso lg:block">
        <Image
          src={images.counter}
          alt="The marble bar at Café Pink"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/30 to-espresso/20" />
        <div className="absolute inset-0 flex flex-col justify-between p-10">
          <Logo name={settings.name} tone="light" />
          <div className="max-w-sm">
            <p className="font-serif text-[clamp(1.8rem,2.6vw,2.4rem)] font-light italic leading-snug text-cream/90">
              &ldquo;The room is only as good as the people looking after it.&rdquo;
            </p>
            <p className="mt-4 text-[9px] uppercase tracking-[0.2em] text-cream/40">
              Staff dashboard · Indiranagar
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col px-5 py-10 sm:px-12 lg:px-16">
        <div className="lg:hidden">
          <Logo name={settings.name} />
        </div>
        <div className="my-auto w-full max-w-sm py-12 lg:mx-auto">
          <p className="eyebrow">Staff access</p>
          <h1 className="display mt-3 text-[clamp(2.2rem,4vw,3rem)]">Welcome back.</h1>
          <p className="mt-4 text-[13px] leading-relaxed text-clay">
            Sign in to review reservation requests, confirm tables and keep the menu up to
            date.
          </p>

          <LoginForm defaultEmail={localMode ? demo.email : ""} />

          {showDemo && (
            <div className="mt-8 border border-espresso/12 bg-parchment/70 p-4">
              <p className="text-[9px] uppercase tracking-[0.18em] text-clay">
                Local development
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-espresso/70">
                Supabase isn&apos;t configured, so the dashboard is using the local demo
                database. Sign in with <strong className="font-medium">{demo.email}</strong> /{" "}
                <strong className="font-medium">{demo.password}</strong>.
              </p>
            </div>
          )}

          <p className="mt-8 text-[10px] leading-relaxed text-clay/60">
            Access is restricted to café staff. Restaurant operations are logged.
          </p>
        </div>
      </div>
    </main>
  );
}
