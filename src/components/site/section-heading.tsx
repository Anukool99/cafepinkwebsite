import { cn } from "@/lib/utils";

export function SectionHeading({
  kicker,
  title,
  description,
  action,
  align = "left",
  className,
  light = false,
}: {
  kicker: string;
  title: React.ReactNode;
  description?: string;
  action?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  light?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-8",
        align === "center" && "items-center text-center",
        action && "lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        <div
          className={cn(
            "flex items-center gap-3.5",
            align === "center" && "justify-center",
          )}
        >
          <span
            className={cn("h-px w-8 bg-gold/70", light && "bg-gold/50")}
            aria-hidden
          />
          <p className={cn("eyebrow", light && "text-cream/50")}>{kicker}</p>
        </div>
        <h2
          className={cn(
            "display mt-5 text-[clamp(2.15rem,4.6vw,3.6rem)]",
            light ? "text-cream" : "text-ink",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-6 max-w-xl text-[13.5px] leading-[1.95]",
              light ? "text-cream/55" : "text-taupe",
              align === "center" && "mx-auto",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
