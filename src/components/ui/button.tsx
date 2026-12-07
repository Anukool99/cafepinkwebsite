import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[2px] font-sans text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-espresso text-cream hover:bg-espresso-soft active:bg-espresso",
        terracotta:
          "bg-terracotta text-cream hover:bg-[#955e43] active:bg-[#8a573e]",
        outline:
          "border border-espresso/25 bg-transparent text-espresso hover:border-espresso hover:bg-espresso hover:text-cream",
        light:
          "bg-cream text-espresso hover:bg-white active:bg-sand",
        ghost:
          "bg-transparent text-espresso hover:bg-espresso/[0.06]",
        link:
          "h-auto rounded-none bg-transparent p-0 text-espresso underline decoration-espresso/30 underline-offset-[6px] hover:decoration-espresso",
        destructive:
          "bg-[#8c3b2e] text-cream hover:bg-[#7a3327]",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-[10px] tracking-[0.16em]",
        lg: "h-12 px-8",
        icon: "size-9 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
