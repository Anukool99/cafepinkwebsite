"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      offset={20}
      toastOptions={{
        style: {
          background: "#33251F",
          color: "#F8F5EF",
          border: "1px solid rgba(248,245,239,0.14)",
          borderRadius: "2px",
          fontFamily: "var(--font-dm-sans), sans-serif",
          fontSize: "13px",
          letterSpacing: "0.01em",
          padding: "12px 16px",
          boxShadow: "0 20px 50px -25px rgba(51,37,31,0.6)",
        },
        className: "sonner-toast",
      }}
    />
  );
}
