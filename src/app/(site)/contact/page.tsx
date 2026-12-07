import { ContactSection } from "@/components/site/contact-section";
import { ReservationCta } from "@/components/site/reservation-cta";
import { getStore } from "@/lib/data";

export const metadata = {
  title: "Contact & directions",
  description:
    "Find Café Pink on 100 Feet Road, Indiranagar, Bengaluru. Opening hours, phone, WhatsApp and directions.",
};

export default async function ContactPage() {
  const settings = await getStore().getSettings();

  return (
    <>
      <section className="border-b border-ink/10 bg-parchment pb-16 pt-[122px] sm:pb-20 sm:pt-[146px]">
        <div className="shell">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3.5">
                <span className="h-px w-8 bg-gold/70" aria-hidden />
                <p className="eyebrow">Find us</p>
              </div>
              <h1 className="display mt-5 text-[clamp(2.9rem,6.5vw,5.4rem)] text-ink">
                On the quiet end
                <br />
                of <em className="italic text-rose">100 Feet Road.</em>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <p className="max-w-sm text-[13px] leading-[1.95] text-taupe">
                Two minutes from Indiranagar metro, under the frangipani. Walk in, call
                ahead, or message us — we answer WhatsApp between services.
              </p>
            </div>
          </div>
        </div>
      </section>

      <ContactSection settings={settings} showHeading={false} />

      <section className="border-t border-ink/10 bg-parchment py-16 sm:py-20">
        <div className="shell grid gap-10 sm:grid-cols-3">
          <div>
            <p className="eyebrow">Group bookings</p>
            <p className="mt-4 text-[12.5px] leading-[1.95] text-taupe">
              For nine or more guests, or a partial buy-out of the back room, write to us
              at {settings.email} and we’ll plan it with you.
            </p>
          </div>
          <div>
            <p className="eyebrow">Private hire</p>
            <p className="mt-4 text-[12.5px] leading-[1.95] text-taupe">
              The courtyard and back room can be reserved for launches and small
              celebrations after 7 pm. Capacity: 28 seated, 45 standing.
            </p>
          </div>
          <div>
            <p className="eyebrow">Press &amp; partnerships</p>
            <p className="mt-4 text-[12.5px] leading-[1.95] text-taupe">
              We’re always happy to talk coffee, collaborations and community projects.
              Email {settings.email} with a little context.
            </p>
          </div>
        </div>
      </section>

      <ReservationCta settings={settings} />
    </>
  );
}
