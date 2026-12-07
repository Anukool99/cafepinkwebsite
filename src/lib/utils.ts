import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Build a wa.me link with an optional prefilled message. */
export function whatsAppLink(number: string, message?: string): string {
  const digits = number.replace(/[^\d]/g, "").slice(-10);
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/91${digits}${query}`;
}
