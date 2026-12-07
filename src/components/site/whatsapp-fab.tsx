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
      <span className="pointer-events-none hidden translate-x-2 border border-ink/10 bg-porcelain px-3 py-2 text-[8px] uppercase tracking-[0.22em] text-ink opacity-0 shadow-sm transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block">
        Message us
      </span>
      <span className="flex size-12 items-center justify-center rounded-full border border-gold/40 bg-ink text-cream shadow-[0_18px_36px_-16px_rgba(36,27,30,0.55)] transition-colors duration-400 group-hover:bg-rose">
        <MessageCircle className="size-[18px]" strokeWidth={1.3} />
      </span>
    </a>
  );
}
