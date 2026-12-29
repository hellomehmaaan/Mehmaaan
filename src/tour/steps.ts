import type { Chat, Ctx, Step, Tour } from "./types";

/* ---------- Web check-in ---------- */
const GUEST = "Riya Sharma";
const CO_GUEST = "Rohan Verma";
const HOST = "Palm Stays";
const booking = (c: Ctx) => c.dash.S.B.find((b: { g: string }) => c.dash.guest(b.g).name === GUEST);
const url = (c: Ctx) => `mehmaaan.in/c/${booking(c).code}`;
const toRiya = (c: Ctx, text: string, title: string): Chat => ({ from: HOST, to: GUEST, messages: [{ text, link: { title, url: url(c) } }] });

/** Sample ID photo that came out blurry. */
const BLURRY =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 155 100"><filter id="b"><feGaussianBlur stdDeviation="4"/></filter><rect width="155" height="100" fill="#d9ddd6"/><g filter="url(#b)"><rect x="10" y="10" width="135" height="80" rx="6" fill="#f5efe0"/><rect x="10" y="10" width="135" height="16" fill="#c98a5a"/><circle cx="38" cy="54" r="15" fill="#8a7466"/><rect x="66" y="42" width="62" height="7" fill="#6f7a74"/><rect x="66" y="56" width="46" height="6" fill="#9aa39d"/><rect x="66" y="69" width="54" height="6" fill="#9aa39d"/></g></svg>',
  );

/** Draws a sample signature for visitors who press the button instead of signing. */
async function sampleSignature(c: Ctx) {
  const pad = (await c.need("#sig")) as HTMLCanvasElement;
  const g = c.dash.GU;
  if (!g.d.sign) {
    const x = pad.getContext("2d")!;
    const w = pad.clientWidth;
    const h = pad.clientHeight;
    x.beginPath();
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const px = w * (0.2 + 0.6 * t);
      const py = h * (0.52 - 0.24 * Math.sin(t * 15) * (1 - t * 0.7));
      if (i) x.lineTo(px, py);
      else x.moveTo(px, py);
      x.stroke();
      if (i % 6 === 0) await c.pause(28);
    }
    g.d.sign = true;
    g.d.signUrl = pad.toDataURL("image/png");
  }
}

const welcome: Step[] = [
  {
    chapter: "Booking", who: "host", app: "dash", hash: "bookings", target: "a.fnew",
    title: "Start with a booking", body: "This is your bookings list. Add the stay you just confirmed.", cta: "New booking",
  },
  {
    chapter: "Booking", who: "host", app: "dash", hash: "new", target: "#fsave",
    title: "Add the stay", body: "Dates, guests and one phone number are enough. Save it to get the guest’s own link.", cta: "Save and get the link",
    before: async (c) => {
      const set = async (sel: string, v: string) => {
        const el = (await c.need(sel)) as HTMLInputElement;
        el.value = v;
        el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      await set("#fp", "p3");
      await set("#fa", c.dash.day(2));
      await set("#fd", c.dash.day(5));
      await set("#famt", "18000");
      await c.type("#fname", GUEST);
      await c.type("#fphone", "98765 01234");
    },
  },
  {
    chapter: "Send the link", who: "host", app: "dash", target: "#shn",
    title: "Send the check-in link", body: "The message is written for you. Send it on WhatsApp, SMS or email, now or on a schedule.", cta: "Send now",
  },
  {
    chapter: "Guest checks in", who: "guest", target: "chat",
    chat: (c) => toRiya(c, c.dash.fill(c.dash.S.T[0].body, booking(c)).split("\n\n")[0] + "\n\nPlease complete your online check-in before you arrive.", "Check in for Palm Retreat"),
    title: "Now you’re the guest", body: "Riya gets one personal link. No app to install, no password.", cta: "Open the link",
  },
  {
    chapter: "Guest checks in", who: "guest", app: "dash", hash: (c) => "checkin-" + booking(c).code, target: "[data-a=gstart]",
    title: "Your welcome, your name", body: "The page carries your brand and the stay details. It takes about three minutes.", cta: "Start check-in",
  },
  {
    chapter: "Guest checks in", who: "guest", app: "dash", target: "[data-a=gnext]",
    title: "Details, mostly filled in", body: "What you added to the booking is already here. Riya only adds what’s missing.", cta: "Continue",
    before: async (c) => {
      await c.click("[data-a=gopt]", "F");
      for (const [i, v] of [["a5", "31–45"], ["a7", "Leisure"]]) {
        const el = (await c.need("#gf-" + i)) as HTMLSelectElement;
        el.value = v;
        el.dispatchEvent(new Event("change"));
        await c.pause(160);
      }
    },
  },
  {
    chapter: "Guest checks in", who: "guest", app: "dash", target: "[data-f=front] .upl",
    title: "ID, from the phone", body: "Riya takes a photo of her ID. Here we use a sample, so please don’t upload a real one.", cta: "Add a sample ID",
    act: async (c) => {
      await c.click("[data-f=front] [data-a=gsample]");
      await c.pause(450);
      await c.click("[data-f=back] [data-a=gsample]");
      await c.pause(650);
      await c.click("[data-a=gnext]");
    },
  },
  {
    chapter: "Guest checks in", who: "guest", app: "dash", target: "[data-f=photo] .upl",
    title: "A quick selfie", body: "So you can match the face at the door with the ID.", cta: "Take a sample selfie",
    act: async (c) => {
      await c.click("[data-f=photo] [data-a=gsample]");
      await c.pause(700);
      await c.click("[data-a=gnext]");
    },
  },
  {
    chapter: "Guest checks in", who: "guest", app: "dash", target: "#sig", draw: true,
    title: "Sign on the screen", body: "Draw a signature in the box. House rules are agreed in the same step.", cta: "Sign for me",
    act: async (c) => {
      await sampleSignature(c);
      await c.pause(350);
      const box = (await c.need("#gtnc")) as HTMLInputElement;
      box.checked = true;
      box.dispatchEvent(new Event("change"));
      await c.pause(500);
      await c.click("[data-a=gnext]");
    },
  },
  {
    chapter: "Guest checks in", who: "guest", app: "dash", target: "[data-a=gsubmit]",
    title: "Check and submit", body: "One last look, then it goes straight to you.", cta: "Submit check-in",
  },
  {
    chapter: "Guest checks in", who: "guest", app: "dash", target: "a[href^='https://wa.me']",
    title: "Co-guests use the same link", body: "Riya forwards it to Rohan, and he adds his own details and ID.", cta: "Send to Rohan",
    act: async (c) => {
      const b = booking(c);
      const lead = b.party[0];
      b.party.push({ ...lead, name: CO_GUEST, gender: "Male", purpose: "—", phone: "", lead: false, sign: false, signUrl: "", hue: 200, at: Date.now(), frontUrl: BLURRY });
      b.st = "submitted";
      c.dash.logB(b, `${CO_GUEST} completed check-in`);
      c.dash.gRender();
      c.dash.toast("Rohan has checked in too");
      await c.pause(1500);
    },
  },
  {
    chapter: "You review", who: "host", app: "dash", hash: "bookings", target: "booking-row",
    title: "Back at your desk", body: "Both guests are in, and the booking now says Needs review. Open it.", cta: "Open the booking",
    before: (c) => c.dash.clearToasts(),
    act: (c) => c.open("b-" + booking(c).id),
  },
  {
    chapter: "You review", who: "host", app: "dash", target: "[data-a=reqchg]", see: "details.gcard:nth-of-type(2) img, details.gcard + details.gcard img",
    title: "Something isn’t right", body: "Rohan’s ID photo is too blurry to read. Ask for a new one without a phone call.", cta: "Request changes",
    before: async (c) => {
      const all = (await c.need("details.gsec")) as HTMLDetailsElement;
      all.open = true;
      const cards = all.querySelectorAll<HTMLDetailsElement>("details.gcard");
      if (cards[1]) cards[1].open = true;
    },
  },
  {
    chapter: "You review", who: "host", app: "dash", target: ["[data-iss]", "Clearer ID photo for " + CO_GUEST],
    title: "Say what to fix", body: "Pick a ready line or write your own.", cta: "Add this line",
  },
  {
    chapter: "You review", who: "host", app: "dash", target: "#rcok",
    title: "Nudge for the change", body: "Riya gets your note with the same check-in link.", cta: "Send request",
  },
  {
    chapter: "Guest fixes it", who: "guest", target: "chat",
    chat: (c) => toRiya(c, "Hi Riya, thanks for checking in. Please send a clearer ID photo for Rohan Verma. It takes a few seconds.", "Update your check-in"),
    title: "One clear request", body: "No back and forth. The link opens on exactly what needs fixing.", cta: "Open the link",
  },
  {
    chapter: "Guest fixes it", who: "guest", app: "dash", target: "[data-a=gfix]",
    hash: (c) => "checkin-" + booking(c).code,
    before: (c) => c.dash.A.glater(),
    title: "One thing to fix", body: "Everything else Riya sent is still saved.", cta: "Update my check-in",
  },
  {
    chapter: "Guest fixes it", who: "guest", app: "dash", target: "[data-a=gfixgo][data-x='1'][data-s=id]",
    title: "Replace only that photo", body: "Rohan’s ID is swapped for a clear one.", cta: "Update ID",
    after: async (c) => {
      await c.pause(450);
      await c.click("[data-f=front] [data-a=gsample]");
      await c.pause(400);
      await c.click("[data-f=back] [data-a=gsample]");
      await c.pause(600);
      await c.click("[data-a=gnext]");
    },
  },
  {
    chapter: "Guest fixes it", who: "guest", app: "dash", target: "[data-a=gfixdone]",
    title: "Send it back", body: "You’ll see it the moment it’s sent.", cta: "Send updates to host",
  },
  {
    chapter: "You approve", who: "host", app: "dash", hash: (c) => "b-" + booking(c).id, target: "[data-a=accept]",
    title: "Approve the check-in", body: "IDs, photos and signature are complete, two days before they arrive.", cta: "Accept check-in",
    before: (c) => c.dash.clearToasts(),
    after: async (c) => {
      await c.need("#acok");
      await c.pause(800);
      await c.click("#acok");
    },
  },
  {
    chapter: "Share the Experience Book", who: "host", app: "dash", target: "#tourshare",
    title: "Now share the stay", body: "The paperwork is done, so the same link can open your Experience Book.", cta: "Share on WhatsApp",
    before: (c) => {
      c.dash.clearToasts();
      c.dash.modal(
        "Share the Experience Book?",
        `<p>${GUEST} is checked in. Send a nudge to explore the stay. It opens on the link she already has.</p><div class="msgp small" style="margin-top:14px;white-space:pre-wrap">Hi Riya, you’re all checked in! Everything for your stay is on the same link: meals, room upgrades, treks and transfers.\n\nhttps://${url(c)}</div>`,
        `<button class="btn ghost">Not now</button><button class="btn" id="tourshare">Share on WhatsApp</button>`,
      );
    },
    act: async (c) => {
      c.dash.closeModal();
      c.dash.logB(booking(c), "Experience Book shared on WhatsApp");
      c.dash.toast("Experience Book shared on WhatsApp");
      await c.pause(700);
    },
  },
  {
    chapter: "Share the Experience Book", who: "guest", target: "chat",
    chat: (c) => ({
      from: HOST, to: GUEST,
      messages: [
        { text: "Please complete your online check-in before you arrive." },
        { me: true, text: "Done, both of us!" },
        { text: "Hi Riya, you’re all checked in! Everything for your stay is on the same link: meals, room upgrades, treks and transfers.", link: { title: "Explore your stay at Palm Retreat", url: url(c) } },
      ],
    }),
    title: "Same link, new page", body: "Riya doesn’t need a second link or a brochure.", cta: "Explore the stay",
  },
  {
    chapter: "Share the Experience Book", who: "guest", app: "studio",
    title: "Check-in became the welcome", body: "Wi-Fi, meals, upgrades and local experiences, ready before she packs. Scroll the phone to look around.", cta: "Finish",
    before: async (c) => {
      const b = booking(c);
      c.studio.asGuest({ guest: "Riya", fullName: GUEST, checkIn: b.a, checkOut: b.d, guests: b.n, code: b.code, checkedIn: true, stage: "before_arrival" });
      await c.need(".g-root");
    },
    act: () => undefined,
  },
];

/* ---------- Experience Book ---------- */
const experience: Step[] = [
  {
    chapter: "Pick a template", who: "host", app: "studio", hash: "home", target: ["button", "Homestay"],
    title: "Start from a template", body: "Three ready-made Experience Books, with pages and sample content you can change.", cta: "Use Homestay",
  },
  {
    chapter: "Pick a template", who: "host", app: "studio", target: ["footer button", "Create portal"],
    title: "Choose the property", body: "Each property can have its own book, or share one.", cta: "Create it",
    before: async (c) => {
      const row = await c.need("label", "Palm Retreat");
      await c.pause(250);
      const box = row.querySelector("input")!;
      if (!box.checked) box.click();
    },
  },
  {
    chapter: "Make it yours", who: "host", app: "studio", target: ["nav[aria-label=Studio] button", "Design"],
    title: "Make it look like you", body: "Colours, fonts and buttons change on every page at once.", cta: "Open Design",
  },
  {
    chapter: "Make it yours", who: "host", app: "studio", target: ["aside button[aria-pressed]", "Forest"],
    title: "Pick a look", body: "Ten ready looks to start from. Every page changes with your choice.", cta: "Use Forest", watch: ".g-root",
    after: (c) => c.pause(1400),
  },
  {
    chapter: "Make it yours", who: "host", app: "studio", target: "[data-lib=rentals]",
    title: "Add something to offer", body: "Rentals, meals, room upgrades, decorations, local partners. Add rentals to the home page.", cta: "Add rentals", watch: ".g-root",
    before: async (c) => {
      await c.click("nav[aria-label=Studio] button", "Add");
      await c.need("[data-lib=rentals]");
      const blocks = await c.need("[data-block-id]:not([data-block-id=header]):not([data-block-id=footer])");
      if (!c.find("[data-lib=hero][aria-current=true]")) {
        blocks.click();
        await c.pause(200);
      }
    },
    after: (c) => c.pause(1500),
  },
  {
    chapter: "Go live", who: "host", app: "studio", target: ["section button", "Publish"],
    title: "It’s in your book", body: "Scooter, motorbike and car, with prices you can change any time. Ready to publish.", cta: "Publish",
  },
  {
    chapter: "Go live", who: "host", app: "studio", target: ["[role=dialog] footer button", "Publish portal"],
    title: "A quick check, then live", body: "Missing prices or broken links are caught before guests see them.", cta: "Publish portal",
  },
  {
    chapter: "Go live", who: "host", app: "studio", target: ["[role=dialog] footer button", "View as guest"],
    title: "You’re live", body: "Every guest opens it from their own check-in link. See it on Riya’s phone.", cta: "View as guest",
    after: (c) => c.studio.asGuest({}),
  },
  {
    chapter: "A guest asks", who: "guest", app: "studio", target: ["button", "Rent"],
    title: "Riya finds the scooter", body: "She sees it while planning her day, without having to call reception.", cta: "Rent the scooter",
    before: (c) => c.studio.asGuest({}),
  },
  {
    chapter: "A guest asks", who: "guest", app: "studio", target: ["button", "Raise request"],
    title: "Three days, delivered", body: "Price, days and what to bring, all clear before she asks.", cta: "Raise request",
    after: (c) => c.pause(1300),
  },
  {
    chapter: "You confirm", who: "host", app: "studio", hash: "requests", target: ["button", "Confirm"],
    title: "The request reaches you", body: "Nothing is booked until you say yes. Confirm it, or decline with a reason.", cta: "Confirm",
  },
  {
    chapter: "You confirm", who: "host", app: "studio", target: ["[role=dialog] footer button", "Confirm"],
    title: "Reply in one tap", body: "Riya sees your message and the status on the same link.", cta: "Confirm the request",
    before: async (c) => {
      await c.need("[role=dialog] footer button", "Confirm");
      await c.click("[role=dialog] button", "Driver will call");
    },
    after: (c) => c.pause(900),
  },
  {
    chapter: "Your month", who: "host", app: "studio", hash: "requests", target: "main .grid.grid-cols-3",
    title: "A month of small yeses", body: "Rentals, meals, decorations and upgrades add up here as you confirm them.", cta: "See the month",
    before: async (c) => {
      if (!c.studio.state.requests.some((r: { title: string }) => r.title === "Birthday decoration")) c.studio.month();
      await c.need("b", "Tara Joshi");
      await c.pause(600);
    },
    act: () => undefined,
  },
  {
    chapter: "Your month", who: "host", app: "studio", report: true, target: "report",
    title: "27 requests, ₹31,000 extra", body: "From guests who had already booked. These are sample figures, so yours will depend on your stay and what you offer.", cta: "Finish",
    act: () => undefined,
  },
];

/* ---------- CRM ---------- */
const STAY = "hb2041";
const feedbackWeek = (c: Ctx) => {
  Object.assign(c.dash.U, { fbt: "resp", fbf: "all", fbw: "custom", fbdf: c.dash.day(-7), fbdt: c.dash.day(0), fbp: "all" });
};
const crm: Step[] = [
  {
    chapter: "Ask for feedback", who: "host", app: "dash", hash: "feedback", target: "[data-a=fbdue]",
    title: "Meera checked out", body: "Mehmaaan reminds you who hasn’t been asked how the stay went.", cta: "Request feedback",
    before: async (c) => {
      feedbackWeek(c);
      c.dash.render();
    },
  },
  {
    chapter: "Ask for feedback", who: "host", app: "dash", target: "#fbds",
    title: "Send it as it is", body: "Your message is ready, and each guest gets a link for their own stay.", cta: "Send",
  },
  {
    chapter: "The guest replies", who: "guest", target: "chat",
    chat: () => ({ from: HOST, to: "Meera Iyer", messages: [{ text: "Hi Meera, thank you for staying at City Nest Studio! How was it? Tell us in under 2 minutes.", link: { title: "How was your stay?", url: "mehmaaan.in/f/K7Q2MD" } }] }),
    title: "Now you’re Meera", body: "It arrives while the stay is still fresh.", cta: "Open the form",
  },
  {
    chapter: "The guest replies", who: "guest", app: "dash", hash: "feedback-K7Q2MD", target: "[data-q=q1] .starin",
    title: "Rate the stay", body: "Tap any number of stars. Go on, be honest.", cta: "Give 5 stars",
    act: async (c, hit) => {
      const n = Number(hit?.closest<HTMLElement>("[data-n]")?.dataset.n || 5);
      for (const [q, v] of [["q1", n], ["q2", Math.min(5, n + 1)], ["q3", 5]]) {
        await c.click(`[data-a=fgstar][data-q=${q}][data-n='${v}']`);
        await c.pause(220);
      }
    },
  },
  {
    chapter: "The guest replies", who: "guest", app: "dash", target: "[data-a=fgsend]",
    title: "In her own words", body: "You choose the questions. Short forms get finished.", cta: "Send feedback",
    before: async (c) => {
      ((await c.need("#fgname")) as HTMLInputElement).value = "Meera Iyer";
      const good = Number(c.dash.FG.ans.q1) >= 4;
      await c.type("[data-fq=q4]", good ? "Quiet room and an early breakfast before my meetings. Loved it." : "Kind host and a quiet room, but the shower took a while to warm up.");
    },
  },
  {
    chapter: "The guest replies", who: "guest", app: "dash", target: "a[href*='review']",
    title: "Your Google reviews grow", body: "Every guest gets the review button, whatever they rated. It opens your own Google page.", cta: "Continue",
    act: () => undefined,
  },
  {
    chapter: "Listen", who: "host", app: "dash", hash: "feedback", target: "feedback-row",
    title: "It’s with you already", body: "Ratings, replies and who’s still to answer, in one place. Open Meera’s.", cta: "Read the reply",
    before: (c) => {
      feedbackWeek(c);
      c.dash.render();
    },
    act: (c) => {
      const row = c.dash.S.B.find((b: { id: string }) => b.id === STAY);
      c.dash.A.fbrow({ dataset: { b: row.id } }, { target: { closest: () => null } });
    },
  },
  {
    chapter: "Listen", who: "host", app: "dash", target: ".fbr",
    title: "Heard privately, too", body: "Small problems reach you here, so you can fix them before the next guest.", cta: "Open her profile",
    act: async (c) => {
      c.dash.closeModal();
      await c.open("g-g5");
    },
  },
  {
    chapter: "Remember", who: "host", app: "dash", hash: "g-g5", target: `[data-c=bnote][data-b=${STAY}]`,
    title: "Remember the small things", body: "Every check-in builds a profile. Add a note, and it’s there when she books again.", cta: "Add a note",
    act: async (c) => {
      await c.type(`[data-c=bnote][data-b=${STAY}]`, "Quiet room, breakfast by 7. Travels for work.");
      await c.pause(700);
    },
  },
  {
    chapter: "Reach out", who: "host", app: "dash", hash: "campaigns", target: "campaign-row",
    title: "Say hello again", body: "Write a message once and reuse it. Let’s run this one.", cta: "Use this message",
    before: (c) => c.dash.clearToasts(),
    act: async (c) => {
      c.dash.U.runTpl = "c1";
      await c.open("guests");
    },
  },
  {
    chapter: "Reach out", who: "host", app: "dash", hash: "guests", target: "#flt-crm",
    title: "Choose the right few", body: "Filter by property, dates, age or channel, so it only reaches people who’d care.", cta: "Open filters",
    after: async (c) => {
      await c.click("[data-cat=props]");
    },
  },
  {
    chapter: "Reach out", who: "host", app: "dash", target: "[role=option][data-v=p3]",
    title: "Guests who know the place", body: "Pick everyone who has stayed at Palm Retreat.", cta: "Pick Palm Retreat",
    after: async (c) => {
      await c.pause(450);
      await c.click("[data-fok]");
    },
  },
  {
    chapter: "Reach out", who: "host", app: "dash", target: "[data-a=cmrun]",
    title: "Your list is ready", body: "The full list became a handful of past guests.", cta: "Run campaign",
  },
  {
    chapter: "Reach out", who: "host", app: "dash", target: "#rgo",
    title: "See it before it goes", body: "Names fill in by themselves, and only channels each guest agreed to are used.", cta: "Send now",
  },
  {
    chapter: "Reach out", who: "guest", target: "chat",
    chat: (c) => ({
      from: HOST, to: "Kabir Malhotra",
      messages: [
        { text: c.dash.fill(c.dash.S.CMP[0].body.replace("{{first_name}}", "Kabir"), c.dash.S.B[0]) },
        { me: true, text: "Perfect timing. Is the weekend after next free?" },
      ],
    }),
    title: "A conversation, not a blast", body: "Kabir replies to you directly. No commission, no middleman.", cta: "Finish",
    act: () => undefined,
  },
];

export const TOURS: Tour[] = [
  {
    slug: "welcome", tab: "Web check-in", app: "dash",
    title: "Web check-in",
    line: "Create a booking, send the link, check in as the guest, ask for a fix and approve.",
    points: ["Play both the host and the guest", "Nudge for a clearer ID", "Share the stay on the same link"],
    end: { title: "Checked in, two days early.", body: "One link took Riya from booking to welcome. No photocopies, no calls, no app." },
    steps: welcome,
  },
  {
    slug: "experience-book", tab: "Experience Book", app: "studio",
    title: "Experience Book",
    line: "Build a guest portal from a template, go live and watch the requests come in.",
    points: ["Pick a template and a look", "Confirm a guest’s request", "See a month of extra revenue"],
    end: { title: "Your stay, ready to say yes to.", body: "In this sample month, 27 requests brought in ₹31,000 on top of room bookings." },
    steps: experience,
  },
  {
    slug: "crm", tab: "CRM", app: "dash",
    title: "CRM",
    line: "Ask for feedback, read it, remember the guest and write to the right few.",
    points: ["Rate a stay as the guest", "Keep notes that last", "Message past guests who’d care"],
    end: { title: "Guests remember being remembered.", body: "Feedback, reviews, notes and messages, all starting from one check-in." },
    steps: crm,
  },
];
