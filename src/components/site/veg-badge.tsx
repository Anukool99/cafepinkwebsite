import { cn } from "@/lib/utils";

export function VegBadge({
  vegetarian,
  className,
  withLabel = false,
}: {
  vegetarian: boolean;
  className?: string;
  withLabel?: boolean;
}) {
  return (
    <span
      title={vegetarian ? "Vegetarian" : "Non-vegetarian"}
      className={cn(
        "inline-flex items-center gap-1.5 align-middle",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-[13px] items-center justify-center border",
          vegetarian ? "border-[#556b4a]" : "border-[#8c2f39]",
        )}
        aria-hidden
      >
        {vegetarian ? (
          <span className="size-1.5 rounded-full bg-[#556b4a]" />
        ) : (
          <span className="h-0 w-0 border-x-[3.5px] border-b-[6px] border-x-transparent border-b-[#8c2f39]" />
        )}
      </span>
      {withLabel && (
        <span className="text-[9px] uppercase tracking-[0.14em] text-taupe">
          {vegetarian ? "Veg" : "Non-veg"}
        </span>
      )}
      <span className="sr-only">{vegetarian ? "Vegetarian" : "Non-vegetarian"}</span>
    </span>
  );
}
