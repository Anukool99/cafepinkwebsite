import { MessageCircle } from "lucide-react";

import { whatsAppLink } from "@/lib/utils";

export function WhatsAppFab({ number, name }: { number: string; name: string }) {
  return (
    <a
      href={whatsAppLink(number, `Hello ${name}, I'd like to ask about a table.`)}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-5 z-30 flex items-center gap-2 sm:bottom-7 sm:right-7"
    >
      <span className="pointer-events-none hidden translate-x-2 rounded-[2px] bg-espresso px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-cream opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block">
        Message us
      </span>
      <span className="flex size-12 items-center justify-center rounded-full bg-espresso text-cream shadow-[0_14px_30px_-12px_rgba(51,37,31,0.6)] transition-colors duration-300 group-hover:bg-terracotta">
        <MessageCircle className="size-5" strokeWidth={1.4} />
      </span>
    </a>
  );
}
