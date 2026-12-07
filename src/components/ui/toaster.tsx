"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      offset={20}
      toastOptions={{
        style: {
          background: "#241B1E",
          color: "#FCFAF7",
          border: "1px solid rgba(252,250,247,0.14)",
          borderRadius: "0px",
          fontFamily: "var(--font-jost), sans-serif",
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
