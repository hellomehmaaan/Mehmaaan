export type Product = {
  slug: string;
  /** Plain category, e.g. "Web check-in" */
  kind: string;
  name: string;
  /** One-line summary, used in llms.txt */
  line: string;
  head: string;
  headEm: string;
  formTitle: string;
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
    formTitle: "See Mehmaaan Welcome in a demo",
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
    formTitle: "See the Experience Book in a demo",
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
    formTitle: "See Mehmaaan CRM in a demo",
    video: { youtubeId: "", file: "/videos/crm.mp4", thumb: "/videos/crm.jpg" },
    seo: {
      title: "Mehmaaan CRM: Guest CRM for Hotels and Homestays",
      description: "Turn one stay into the next one. Every check-in builds a guest profile, and one warm WhatsApp message brings guests back, booked direct with you.",
    },
  },
];

export const productPath = (p: Product) => `/products/${p.slug}`;
export const VIDEOS_PATH = "/how-it-works";
