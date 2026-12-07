"use client";

import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import "./calendar.css";

import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

export function Calendar({ className, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays
      className={cn("rdp-root w-full p-2", className)}
      {...props}
    />
  );
}
