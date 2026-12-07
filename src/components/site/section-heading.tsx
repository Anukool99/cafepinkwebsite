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
        "flex flex-col gap-6",
        align === "center" && "items-center text-center",
        action && "lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        <p className={cn("eyebrow", light && "text-cream/45")}>{kicker}</p>
        <h2
          className={cn(
            "display mt-4 text-[clamp(2.1rem,4.4vw,3.5rem)]",
            light ? "text-cream" : "text-espresso",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-5 max-w-xl text-[14px] leading-relaxed",
              light ? "text-cream/60" : "text-clay",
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
