export type AppName = "dash" | "studio";
export type Who = "host" | "guest";

export type ChatMessage = { me?: boolean; text: string; link?: { title: string; url: string } };
export type Chat = { from: string; to: string; messages: ChatMessage[] };

/** What a step can do. Everything happens inside the visitor's browser. */
export type Ctx = {
  /** True while replaying earlier steps after Back or a chapter jump: no typing animation, no pauses. */
  fast: boolean;
  // The tour screens are plain, untyped pages (tour/dashboard-bridge.js and studio/src/tour-main.tsx)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dash: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  studio: any;
  /** First visible match in the current screen. */
  find: (selector: string, text?: string) => HTMLElement | null;
  /** Waits until a visible match exists. */
  need: (selector: string, text?: string) => Promise<HTMLElement>;
  click: (selector: string, text?: string) => Promise<void>;
  type: (selector: string, text: string) => Promise<void>;
  /** Opens a screen and waits for it. */
  open: (hash: string) => Promise<void>;
  pause: (ms: number) => Promise<void>;
};

export type Step = {
  chapter: string;
  who: Who;
  /** Screen this step happens on. Leave out for a chat message. */
  app?: AppName;
  hash?: string | ((c: Ctx) => string);
  chat?: (c: Ctx) => Chat;
  /** What to highlight: a selector, optionally with the text it must contain. */
  target?: string | [string, string];
  /** On phones: scroll to this instead, when the highlighted control is always on screen. */
  see?: string;
  /** On phones: the part of the builder to look at while the step plays. */
  watch?: string;
  title: string;
  body: string;
  /** Label of the button that does the step for the visitor. */
  cta?: string;
  /** Prepares the screen before the step is shown. */
  before?: (c: Ctx) => void | Promise<void>;
  /** Replaces the default, which is a click on the target. `hit` is what the visitor clicked. */
  act?: (c: Ctx, hit?: Element) => void | Promise<void>;
  /** Runs after the click. */
  after?: (c: Ctx) => void | Promise<void>;
  /** The visitor draws on the target; it moves on when they lift the finger. */
  draw?: boolean;
  /** Shows the month summary over the screen. */
  report?: boolean;
};

export type Tour = {
  slug: string;
  /** Short name for the tabs. */
  tab: string;
  app: AppName;
  title: string;
  line: string;
  points: string[];
  end: { title: string; body: string };
  steps: Step[];
};
