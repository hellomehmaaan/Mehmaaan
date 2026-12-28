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
  video: {
    /** The part after "v=" in the YouTube link. While it is empty, the player uses `file` instead. */
    youtubeId: string;
    /** 720p copy of the film in public/. */
    file: string;
    /** Still from the film, shown before it plays. */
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
    video: { youtubeId: "", file: "/videos/welcome.mp4", thumb: "/videos/welcome.jpg" },
    seo: {
      title: "Mehmaaan Welcome: Web Check-in for Hotels and Homestays",
      description: "Check-in, finished before they arrive. Guests share details, ID and signature on their phone, so all that’s left at the door is your welcome.",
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
    video: { youtubeId: "", file: "/videos/experience-book.mp4", thumb: "/videos/experience-book.jpg" },
    seo: {
      title: "Mehmaaan Experience Book: Guest Portal for Hotels and Homestays",
      description: "Your whole stay, in their pocket. One branded guest portal for Wi-Fi, menus and house rules, with upgrades, meals and local experiences a tap away.",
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
    video: { youtubeId: "", file: "/videos/crm.mp4", thumb: "/videos/crm.jpg" },
    seo: {
      title: "Mehmaaan CRM: Guest CRM for Hotels and Homestays",
      description: "Turn one stay into the next one. Every check-in builds a guest profile, and one warm WhatsApp message brings guests back, booked direct with you.",
    },
  },
];

export const productPath = (p: Product) => `/products/${p.slug}`;
export const VIDEOS_PATH = "/how-it-works";
