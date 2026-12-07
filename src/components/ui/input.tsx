import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-11 w-full rounded-[2px] border border-espresso/15 bg-white/60 px-3.5 py-2 text-sm text-espresso transition-colors placeholder:text-clay/60 focus-visible:border-espresso/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[104px] w-full resize-y rounded-[2px] border border-espresso/15 bg-white/60 px-3.5 py-3 text-sm leading-relaxed text-espresso transition-colors placeholder:text-clay/60 focus-visible:border-espresso/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      className={cn(
        "mb-2 block font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-espresso/65",
        className,
      )}
      {...props}
    />
  );
}

function FieldError({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs leading-relaxed text-[#9c4132]">
      {children}
    </p>
  );
}

export { Input, Textarea, Label, FieldError };
