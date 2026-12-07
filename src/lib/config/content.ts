import type { GalleryPhoto } from "@/lib/types";

const photo = (id: string, width = 1200, height = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&h=${height}&q=80`;

export const images = {
  hero: photo("photo-1554118811-1e0d58224f24", 2200, 1500),
  heroAlt: photo("photo-1501339847302-ac426a4a7cbb", 1600, 2000),
  interior: photo("photo-1521017432531-fbd92d768814", 1800, 1200),
  interiorTall: photo("photo-1559339352-11d035aa65de", 1200, 1600),
  counter: photo("photo-1559925393-8be0ec4767c8", 1600, 1100),
  table: photo("photo-1445116572660-236099ec97a0", 1400, 1000),
  coffee: photo("photo-1495474472287-4d71bcdd2085", 1200, 1200),
  latte: photo("photo-1541167760496-1628856ab772", 1200, 1500),
  latteCup: photo("photo-1572442388796-11668a67e53d", 1200, 1200),
  beans: photo("photo-1442512595331-e89e73853f31", 1400, 1000),
  dining: photo("photo-1517248135467-4c7edcad34c4", 1800, 1200),
  garden: photo("photo-1461023058943-07fcbe16d735", 1200, 1500),
  barista: photo("photo-1524350876685-274059332603", 1200, 1500),
  bread: photo("photo-1509440159596-0249088772ff", 1200, 1200),
  salad: photo("photo-1546069901-ba9599a7e63c", 1200, 1200),
  tomatoSalad: photo("photo-1592417817098-8fd3d9eb14a5", 1200, 1200),
  salmon: photo("photo-1467003909585-2f8a72700288", 1200, 1200),
  burger: photo("photo-1551782450-a2132b4ba21d", 1200, 1200),
  pasta: photo("photo-1551183053-bf91a1d81141", 1200, 1200),
  skewers: photo("photo-1555939594-58d7cb561ad1", 1200, 1200),
  avocadoToast: photo("photo-1541519227354-08fa5d50c44d", 1200, 1200),
  toast: photo("photo-1484723091739-30a097e8f929", 1200, 1200),
  corn: photo("photo-1551754655-cd27e38d2076", 1200, 1200),
  dessert: photo("photo-1488477181946-6428a0291777", 1200, 1200),
  cheesecake: photo("photo-1533134242443-d4fd215305ad", 1200, 1200),
  croissant: photo("photo-1555507036-ab1f4038808a", 1200, 1200),
  cookie: photo("photo-1499636136210-6f4ee915583e", 1200, 1200),
  pancakes: photo("photo-1567620905732-2d1ec7ab7445", 1200, 1200),
  eggs: photo("photo-1525351484163-7529414344d8", 1200, 1200),
  coldbrew: photo("photo-1517701550927-30cf4ba1dba5", 1200, 1500),
  tea: photo("photo-1544787219-7f47ccb76574", 1200, 1200),
  risotto: photo("photo-1476124369491-e7addf5db371", 1200, 1200),
  happyHour: photo("photo-1470337458703-46ad1756a187", 1600, 1100),
  tableSetting: photo("photo-1414235077428-338989a2e8c0", 1600, 1200),
  people: photo("photo-1528605248644-14dd04022da1", 1800, 1200),
  exterior: photo("photo-1525610553991-2bede1a236e2", 1200, 1500),
  cafeCounter: photo("photo-1493857671505-72967e2e2760", 1400, 1000),
  windowSeat: photo("photo-1533777857889-4be7c70b33f7", 1200, 1500),
};

export const siteContent = {
  nav: [
    { label: "Home", href: "/" },
    { label: "Our Story", href: "/story" },
    { label: "Menu", href: "/menu" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ],
  hero: {
    kicker: "Indiranagar · Bengaluru · Est. 2019",
    titleTop: "Where the day",
    titleAccent: "slows down.",
    description:
      "A neighbourhood café built around single-origin coffee, wood-fired plates and the kind of afternoon light that asks you to stay a little longer.",
    primaryCta: "Reserve a table",
    secondaryCta: "Explore our menu",
    footnote: "Open daily from 8 am",
  },
  marquee: [
    "Single-origin coffee",
    "Wood-fired kitchen",
    "Garden seating",
    "Pet friendly",
    "Baked in-house daily",
  ],
  about: {
    kicker: "Our story",
    title: "A small room, a long table, and very good coffee.",
    paragraphs: [
      "Café Pink began in 2019 with a second-hand roaster, three marble tables and the stubborn idea that a café should feel like someone's living room — warm, unhurried, a little imperfect.",
      "Today the room has grown into a courtyard, the kitchen into a wood-fired one. What hasn't changed is the way we work: slowly, seasonally, and always around the table.",
    ],
    signature: "Ananya & Dev — Founders",
    stats: [
      { value: "2019", label: "Serving since" },
      { value: "100%", label: "Arabica, direct trade" },
      { value: "48", label: "Seats, inside & garden" },
    ],
  },
  featured: {
    kicker: "From the kitchen",
    title: "A few things worth ordering twice.",
    description:
      "Our menu follows the market and the season. These are the plates our regulars keep coming back for.",
    cta: "View the full menu",
  },
  experience: {
    kicker: "The experience",
    title: "Built for the long, unhurried meal.",
    description:
      "Come for a flat white and the newspaper, or settle in for a slow dinner under the frangipani. The room is yours for as long as you need it.",
    cards: [
      {
        title: "The courtyard",
        description:
          "Sixteen seats under a sixty-year-old frangipani tree. Our favourite place to be at 5 pm.",
        image: images.interiorTall,
        imageAlt: "Terrace seating open to the evening air",
      },
      {
        title: "The marble bar",
        description:
          "A front-row seat to the espresso machine, the pastry case and the day's best conversations.",
        image: images.cafeCounter,
        imageAlt: "Counter seating beneath the café menu board",
      },
      {
        title: "The back room",
        description:
          "A quiet, wood-panelled room for long lunches, work afternoons and small celebrations.",
        image: images.dining,
        imageAlt: "Warm wood-panelled interior room",
      },
    ],
  },
  gallery: {
    kicker: "A look inside",
    title: "Mornings, middays, and the last of the light.",
    images: [
      { src: images.interior, alt: "Sunlit front room with wooden tables", span: "wide" },
      { src: images.latte, alt: "A flat white, on its way to the table", span: "tall" },
      { src: images.avocadoToast, alt: "Breakfast toast with soft egg", span: "normal" },
      { src: images.exterior, alt: "Café exterior on 100 Feet Road", span: "normal" },
      { src: images.coffee, alt: "Three cups of coffee on a table", span: "normal" },
      { src: images.table, alt: "The window table, set for one", span: "normal" },
      { src: images.croissant, alt: "Freshly baked croissants", span: "normal" },
      { src: images.dining, alt: "Warmly lit dining room in the evening", span: "normal" },
    ] satisfies GalleryPhoto[],
  },
  reservationCta: {
    kicker: "Reserve",
    title: "Your table is waiting.",
    description:
      "Bookings open 45 days ahead. We hold tables for fifteen minutes — call us if the day runs away from you.",
    note: "For groups of nine or more, write to us and we'll plan it with you.",
  },
  contact: {
    kicker: "Find us",
    title: "On the quiet end of 100 Feet Road.",
    description:
      "Two minutes from Indiranagar metro. Limited parking in the lane behind the café; valet on Friday and Saturday evenings.",
    whatsappLabel: "Message us on WhatsApp",
    directionsLabel: "Get directions",
  },
  story: {
    heroKicker: "Since 2019",
    heroTitle: "A café is a room, a ritual, a way of paying attention.",
    intro:
      "We are a small, independent café in Indiranagar, Bengaluru. We bake our own bread, roast in small batches, and cook a menu that changes as often as the market does.",
    sections: [
      {
        title: "The coffee",
        body: "We work directly with three estates in Chikmagalur and Coorg, roasting weekly in small batches. The filter is always a single origin; the espresso blend changes every season. Ask the barista what's tasting good — they'll be honest.",
        image: images.beans,
        imageAlt: "Roasted coffee beans",
      },
      {
        title: "The kitchen",
        body: "Our wood-fired oven runs from breakfast until close. Sourdough is baked overnight, vegetables come from a farm in Hoskote, and the menu is deliberately short. If something is sold out, it means we made too little of it — which is usually a good sign.",
        image: images.bread,
        imageAlt: "Fresh sourdough loaves",
      },
      {
        title: "The room",
        body: "Forty-eight seats across a marble bar, a sunlit front room and a courtyard under a frangipani. No Wi-Fi passwords on the wall, no rush at the table. Bring a book, bring a friend, bring your dog — all are welcome.",
        image: images.dining,
        imageAlt: "Café interior with warm light",
      },
    ],
    values: [
      { title: "Direct trade", description: "We buy green coffee directly from growers and publish what we pay." },
      { title: "Cooked to order", description: "No shortcuts, no heat lamps. Everything leaves the pass when it's ready." },
      { title: "Low waste", description: "Spent grounds go to the garden; kitchen scraps to a neighbourhood compost." },
    ],
    timeline: [
      { year: "2019", title: "A roaster and three tables", description: "We opened a twelve-seat room above a bookshop on 12th Main." },
      { year: "2021", title: "The kitchen grows up", description: "A wood-fired oven arrived, and with it, our all-day brunch." },
      { year: "2023", title: "The courtyard opens", description: "We took over the back garden and planted the frangipani's companions." },
      { year: "2025", title: "The room as it is", description: "Forty-eight seats, one long marble bar, endless refills of filter coffee." },
    ],
  },
  amenities: [
    "Walk-ins welcome",
    "Garden seating",
    "Pet friendly",
    "Vegetarian friendly",
    "Wheelchair accessible",
    "Card & UPI accepted",
  ],
};
