"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, LockKeyhole } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/input";

const schema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type Credentials = z.infer<typeof schema>;

export function LoginForm({ defaultEmail }: { defaultEmail: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Credentials>({
    resolver: zodResolver(schema),
    defaultValues: { email: defaultEmail, password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const result = (await response.json()) as { error?: string };

    if (!response.ok) {
      setServerError(result.error ?? "Could not sign you in.");
      toast.error(result.error ?? "Could not sign you in.");
      return;
    }

    toast.success("Welcome back.");
    router.replace("/admin");
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
        <FieldError>{errors.email?.message}</FieldError>
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          {...register("password")}
        />
        <FieldError>{errors.password?.message}</FieldError>
      </div>

      {serverError && (
        <div
          role="alert"
          className="border border-[#9c4132]/30 bg-[#9c4132]/[0.05] p-3 text-[12px] leading-relaxed text-[#8c3b2e]"
        >
          {serverError}
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Signing in…
          </>
        ) : (
          <>
            <LockKeyhole className="size-4" strokeWidth={1.5} />
            Sign in
          </>
        )}
      </Button>

      <Link
        href="/"
        className="inline-flex items-center gap-2 pt-2 text-[9px] uppercase tracking-[0.18em] text-clay transition-colors hover:text-espresso"
      >
        <ArrowLeft className="size-3" strokeWidth={1.5} />
        Back to the café site
      </Link>
    </form>
  );
}
