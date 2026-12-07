import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-none font-sans text-[10.5px] font-normal uppercase tracking-[0.26em] transition-all duration-400 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-ink text-cream hover:bg-rose active:bg-[#7c0f45]",
        rose:
          "bg-rose text-cream hover:bg-[#7c0f45] active:bg-[#6b0c3b]",
        terracotta:
          "bg-rose text-cream hover:bg-[#7c0f45] active:bg-[#6b0c3b]",
        outline:
          "border border-gold/60 bg-transparent text-ink hover:border-rose hover:text-rose active:border-rose",
        light:
          "bg-cream text-ink hover:bg-blush active:bg-blush",
        ghost:
          "bg-transparent text-ink hover:bg-ink/[0.05]",
        link:
          "h-auto rounded-none bg-transparent p-0 text-ink underline decoration-gold/60 underline-offset-[6px] hover:decoration-rose hover:text-rose",
        destructive:
          "bg-[#8c3b2e] text-cream hover:bg-[#7a3327]",
      },
      size: {
        default: "h-11 px-7",
        sm: "h-9 px-4 text-[9.5px] tracking-[0.2em]",
        lg: "h-[52px] px-9",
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
