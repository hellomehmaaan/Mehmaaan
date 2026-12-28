export type Product = {
  slug: string;
  /** Plain category, e.g. "Web check-in" */
  kind: string;
  name: string;
  /** One-line summary, used in llms.txt */
  line: string;
  head: string;
  headEm: string;
  sub: string;
  formTitle: string;
  stats: { n: string; t: string; d: string }[];
  /** Picture in the Products menu */
  menuImage: string;
  video: {
    /** The part after "v=" in the YouTube link. Leave empty until the video is posted: the page then shows "Video coming soon". */
    youtubeId: string;
    thumb: string;
  };
  seo: { title: string; description: string };
};

export const PRODUCTS: Product[] = [
  {
    slug: "welcome",
    kind: "Web check-in",
    name: "Mehmaaan Welcome",
    line: "Details, ID and signature, done before guests arrive.",
    head: "Check-in, finished",
    headEm: "before they arrive.",
    sub: "Guests share their details, ID and signature from their own phone. You review it in a tap, so all that’s left at the door is the welcome.",
    formTitle: "See Mehmaaan Welcome in a demo",
    stats: [
      { n: "74%", t: "online check-in ratio", d: "Guests finish check-in on their phone before they reach you." },
      { n: "500+", t: "hours gained annually", d: "No photocopies, no chasing IDs, no retyping registers at midnight." },
    ],
    menuImage: "/videos/menu-welcome.jpg",
    video: { youtubeId: "", thumb: "/videos/welcome.jpg" },
    seo: {
      title: "Mehmaaan Welcome: web check-in for hotels and homestays | Mehmaaan",
      description: "Mehmaaan Welcome is web check-in for homestays, villas and hotels in India: guests share details, ID and signature on their phone before arrival. Book a demo.",
    },
  },
  {
    slug: "experience-book",
    kind: "Guest portal",
    name: "Mehmaaan Experience Book",
    line: "Your stay guide and bookable extras, in your brand.",
    head: "Your whole stay,",
    headEm: "in their pocket.",
    sub: "Wi-Fi, menus, house rules and directions, answered before guests ask. Upgrades, meals, rentals and local experiences, ready to request in a tap.",
    formTitle: "See the Experience Book in a demo",
    stats: [
      { n: "₹23.5K", t: "uplift per month", d: "Extras offered while guests are still deciding what to do." },
      { n: "+18%", t: "extra revenue", d: "From room upgrades, rentals and local partner tie-ups." },
    ],
    menuImage: "/videos/menu-experience-book.jpg",
    video: { youtubeId: "", thumb: "/videos/experience-book.jpg" },
    seo: {
      title: "Mehmaaan Experience Book: guest portal for hotels and homestays | Mehmaaan",
      description: "Mehmaaan Experience Book is a branded guest portal for homestays, villas and hotels: Wi-Fi, menus, house rules and extras guests can request. Book a demo.",
    },
  },
  {
    slug: "crm",
    kind: "Guest CRM",
    name: "Mehmaaan CRM",
    line: "Warm messages that bring past guests back, direct.",
    head: "Turn one stay",
    headEm: "into the next one.",
    sub: "Every check-in builds a guest profile. Send one warm message for a festival, a monsoon offer or an anniversary, and bring guests back, booked direct with you.",
    formTitle: "See Mehmaaan CRM in a demo",
    stats: [
      { n: "7%", t: "guest retention", d: "Past guests come back after one warm, well-timed message." },
      { n: "400%", t: "more Google ratings", d: "Happy guests get a review invite right after checkout." },
    ],
    menuImage: "/videos/menu-crm.jpg",
    video: { youtubeId: "", thumb: "/videos/crm.jpg" },
    seo: {
      title: "Mehmaaan CRM: guest CRM for hotels and homestays | Mehmaaan",
      description: "Mehmaaan CRM helps homestays, villas and hotels bring guests back: guest profiles from every check-in and WhatsApp campaigns for direct bookings. Book a demo.",
    },
  },
];

export const productPath = (p: Product) => `/products/${p.slug}`;
export const VIDEOS_PATH = "/how-it-works";
