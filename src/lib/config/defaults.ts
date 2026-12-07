import type { CafeSettings, MenuCategory, MenuItem } from "@/lib/types";
import { images } from "./content";

export const defaultSettings: CafeSettings = {
  name: "Café Pink",
  tagline: "Neighbourhood café & kitchen",
  description:
    "Single-origin coffee, wood-fired plates and a courtyard in the heart of Indiranagar, Bengaluru.",
  phone: "+91 80 4123 8890",
  whatsapp: "+91 98450 22117",
  email: "hello@cafepink.in",
  address: {
    line1: "12, 100 Feet Road",
    line2: "Indiranagar",
    city: "Bengaluru",
    postalCode: "560038",
    country: "India",
  },
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=100+Feet+Road+Indiranagar+Bengaluru",
  mapEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=77.6288%2C12.9704%2C77.6528%2C12.9864&layer=mapnik&marker=12.9784%2C77.6408",
  instagramUrl: "https://www.instagram.com/",
  facebookUrl: "https://www.facebook.com/",
  hours: [
    { day: 0, open: "08:00", close: "22:00", closed: false },
    { day: 1, open: "08:00", close: "22:00", closed: false },
    { day: 2, open: "08:00", close: "23:00", closed: false },
    { day: 3, open: "08:00", close: "23:00", closed: false },
    { day: 4, open: "08:00", close: "23:00", closed: false },
    { day: 5, open: "08:00", close: "23:30", closed: false },
    { day: 6, open: "08:00", close: "23:30", closed: false },
  ],
  reservation: {
    slotIntervalMinutes: 30,
    durationMinutes: 90,
    maxPartySize: 8,
    maxCoversPerSlot: 20,
    maxBookingsPerSlot: 6,
    advanceBookingDays: 45,
    minLeadTimeMinutes: 90,
    lastSeatingBeforeCloseMinutes: 60,
    blockedDates: [],
    specialNotice: "Kitchen closes at 10:30 pm · Walk-ins always welcome at the bar",
  },
  announcement: "Fresh filter roast this week: Attikan Estate, Chikmagalur",
};

const category = (
  id: string,
  name: string,
  slug: string,
  description: string,
  sortOrder: number,
): MenuCategory => ({ id, name, slug, description, sortOrder, isActive: true });

export const defaultCategories: MenuCategory[] = [
  category("cat-breakfast", "All-day breakfast", "breakfast", "Served from 8 am until 4 pm, because mornings are a state of mind.", 0),
  category("cat-small-plates", "Small plates", "small-plates", "For the middle of the afternoon, or the start of something longer.", 1),
  category("cat-mains", "Mains", "mains", "Wood-fired, slow-cooked, and built for sharing.", 2),
  category("cat-coffee", "Coffee", "coffee", "Roasted weekly in small batches. Ask what's tasting good.", 3),
  category("cat-tea", "Tea & cold", "tea-cold", "Brewed loose, shaken cold, and never too sweet.", 4),
  category("cat-bakes", "Bakes & desserts", "bakes", "From our pastry counter, baked every morning.", 5),
];

const item = (
  id: string,
  categoryId: string,
  name: string,
  description: string,
  price: number,
  imageUrl: string,
  options: { vegetarian?: boolean; featured?: boolean; sortOrder: number },
): MenuItem => ({
  id,
  categoryId,
  name,
  description,
  price,
  imageUrl,
  isVegetarian: options.vegetarian ?? true,
  isFeatured: options.featured ?? false,
  isAvailable: true,
  sortOrder: options.sortOrder,
});

export const defaultMenuItems: MenuItem[] = [
  item("item-benedict", "cat-breakfast", "Pink benedict", "Poached eggs, cultured butter hollandaise and chives on toasted sourdough.", 460, images.eggs, { vegetarian: false, featured: true, sortOrder: 0 }),
  item("item-mushroom-toast", "cat-breakfast", "Avocado & poached egg toast", "Smashed avocado, soft poached egg, chilli oil and lemon on sourdough.", 440, images.avocadoToast, { featured: true, sortOrder: 1 }),
  item("item-omelette", "cat-breakfast", "Masala omelette croissant", "Flaky butter croissant, green chilli omelette, house tomato chutney.", 340, images.croissant, { vegetarian: false, sortOrder: 2 }),
  item("item-pancakes", "cat-breakfast", "Buttermilk pancakes", "Three tall pancakes, whipped honey butter, seasonal fruit and maple.", 380, images.pancakes, { sortOrder: 3 }),
  item("item-fruit-bowl", "cat-breakfast", "Brioche French toast", "Thick-cut brioche, macerated berries, maple butter and toasted almonds.", 380, images.toast, { sortOrder: 4 }),

  item("item-burrata", "cat-small-plates", "Burrata & heirloom tomato", "Creamy burrata, basil oil, aged balsamic and grilled sourdough.", 620, images.tomatoSalad, { featured: true, sortOrder: 0 }),
  item("item-corn-ribs", "cat-small-plates", "Charred corn & avocado bowl", "Charred corn, avocado, greens, lime and toasted seeds.", 420, images.salad, { sortOrder: 1 }),
  item("item-chicken-skewers", "cat-small-plates", "Pepper chicken skewers", "Charcoal-grilled, cracked pepper, curry leaf and yoghurt.", 480, images.skewers, { vegetarian: false, sortOrder: 2 }),
  item("item-sourdough-butter", "cat-small-plates", "Sourdough & cultured butter", "Our daily loaf, salted butter churned in-house.", 220, images.bread, { sortOrder: 3 }),

  item("item-risotto", "cat-mains", "Wood-fired mushroom risotto", "Carnaroli rice, roasted mushrooms, aged parmesan and thyme oil.", 620, images.risotto, { sortOrder: 0 }),
  item("item-sole", "cat-mains", "Grilled river sole", "Line-caught sole, brown butter, capers, charred greens and lemon.", 780, images.salmon, { vegetarian: false, featured: true, sortOrder: 1 }),
  item("item-burger", "cat-mains", "The Pink house burger", "Double patty, smoked cheddar, pickles and house sauce on a milk bun.", 560, images.burger, { vegetarian: false, sortOrder: 2 }),
  item("item-pasta", "cat-mains", "Coconut & curry leaf pasta", "Linguine, coconut cream, curry leaf, roasted mushrooms and peanuts.", 540, images.pasta, { sortOrder: 3 }),

  item("item-filter", "cat-coffee", "Single-origin filter", "Attikan Estate, Chikmagalur. Notes of cocoa, plum and jaggery.", 260, images.coffee, { featured: true, sortOrder: 0 }),
  item("item-flat-white", "cat-coffee", "Flat white", "Two ristretto shots and silky milk. Our house blend, seasonal.", 280, images.latte, { sortOrder: 1 }),
  item("item-cold-brew", "cat-coffee", "Iced vanilla cold brew", "Eighteen-hour steep, Madagascar vanilla, over a single cube.", 320, images.coldbrew, { sortOrder: 2 }),
  item("item-cardamom-latte", "cat-coffee", "Cardamom latte", "Green cardamom, jaggery and espresso. Warm or iced.", 300, images.latteCup, { sortOrder: 3 }),
  item("item-espresso-tonic", "cat-coffee", "Espresso tonic", "Single origin espresso, tonic, orange peel and rosemary.", 330, images.coldbrew, { sortOrder: 4 }),

  item("item-chai", "cat-tea", "Kashmiri rose chai", "Loose-leaf black tea, rose, cardamom and milk. Pot for two.", 220, images.tea, { featured: true, sortOrder: 0 }),
  item("item-jasmine", "cat-tea", "Jasmine silver needle", "White tea, night-blooming jasmine, brewed at 80 degrees.", 280, images.tea, { sortOrder: 1 }),
  item("item-kokum", "cat-tea", "Kokum fizz", "Coastal kokum, soda, lime and a little black salt.", 240, images.happyHour, { sortOrder: 2 }),

  item("item-basque", "cat-bakes", "Basque cheesecake", "Burnt on top, barely set within. Served with macerated berries.", 380, images.cheesecake, { featured: true, sortOrder: 0 }),
  item("item-almond-croissant", "cat-bakes", "Almond croissant", "Two-day laminated dough, frangipane and toasted flakes.", 260, images.croissant, { sortOrder: 1 }),
  item("item-cookie", "cat-bakes", "Dark chocolate sea salt cookie", "Seventy per cent chocolate, brown butter, flaky salt.", 180, images.cookie, { sortOrder: 2 }),
];
