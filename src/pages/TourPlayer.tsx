import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { track } from "../consent";
import { asset } from "../lib";
import { TOURS_PATH, tourPath } from "../tour/paths";
import { TOURS } from "../tour/steps";
import { ChatScreen, MonthReport, rupees, type ReportRow } from "../tour/scenes";
import type { AppName, Chat, Ctx, Step, Tour } from "../tour/types";
import "../landing.css";
import "../tour/tour.css";

const SRC: Record<AppName, string> = { dash: "/tour-app/dashboard.html", studio: "/tour-app/studio.html" };
/** The Studio builder needs this much width; smaller stages show it scaled, or zoomed in on phones. */
const STUDIO_WIDTH = 1320;
const WIDE = 860;
class Cancelled extends Error {}

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const named: Record<string, string[]> = {
  "booking-row": ["tr[data-a=bopen][data-b=hb2060]", "a.bc[href='#b-hb2060']"],
  "feedback-row": ["tr[data-a=fbrow][data-b=hb2041]", ".bc[data-a=fbrow][data-b=hb2041]"],
  "campaign-row": ["[data-a=cmgo][data-c=c1]", "a.bc[href='#cmp-c1']"],
};

function visible(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
}
function findIn(root: ParentNode | null | undefined, selector: string, text?: string): HTMLElement | null {
  for (const s of named[selector] || [selector]) {
    for (const el of root?.querySelectorAll<HTMLElement>(s) || []) {
      if (visible(el) && (!text || el.textContent?.trim().startsWith(text))) return el;
    }
  }
  return null;
}
/** Centres an element in its scroll areas without moving the page around the tour. */
function centre(el: HTMLElement, smooth: boolean, where = 0.5) {
  const doc = el.ownerDocument;
  const view = doc.defaultView!;
  for (let p = el.parentElement; p; p = p.parentElement) {
    const root = p === doc.body || p === doc.documentElement;
    const box = root ? doc.scrollingElement! : p;
    const css = view.getComputedStyle(p);
    if (!root && !/auto|scroll/.test(css.overflowY)) { if (css.position === "fixed") break; continue; }
    if (box.scrollHeight > box.clientHeight + 4) {
      const r = el.getBoundingClientRect();
      const top = root ? 0 : box.getBoundingClientRect().top;
      const h = root ? view.innerHeight : box.clientHeight;
      const from = r.top - top;
      const tall = r.height > h - 160;
      if (tall ? from < 0 || from > h / 2 : from < 70 || from + r.height > h - 90) {
        const to = box.scrollTop + from - Math.max(70, (h - r.height) * where);
        box.scrollTo({ top: to, behavior: smooth ? "smooth" : "instant" });
      }
    }
    if (root || css.position === "fixed") break;
  }
}

/** Nearest scroll area around an element inside a dialog or panel. */
function scroller(el: HTMLElement) {
  const view = el.ownerDocument.defaultView!;
  for (let p = el.parentElement; p && p !== el.ownerDocument.body; p = p.parentElement) {
    const css = view.getComputedStyle(p);
    if (/auto|scroll/.test(css.overflowY) && p.scrollHeight > p.clientHeight + 4) return p;
    if (css.position === "fixed") break;
  }
  return null;
}

type Scene = { app: AppName; who: Step["who"]; chat: Chat | null; report: boolean };
type Box = { x: number; y: number; w: number; h: number };

export function TourPlayer() {
  const { slug } = useParams();
  const tour = TOURS.find((t) => t.slug === slug);
  if (!tour) return <Navigate to={TOURS_PATH} replace />;
  return <Player key={tour.slug} tour={tour} />;
}

function Player({ tour }: { tour: Tour }) {
  const navigate = useNavigate();
  const { steps } = tour;
  const chapters = useMemo(() => [...new Set(steps.map((s) => s.chapter))], [steps]);
  const [mounted, setMounted] = useState(false);
  const [at, setAt] = useState(0);
  const [phase, setPhase] = useState<"loading" | "ready" | "busy" | "done" | "failed">("loading");
  const [scene, setScene] = useState<Scene>({ app: tour.app, who: "host", chat: null, report: false });
  const [swap, setSwap] = useState(true);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [nudge, setNudge] = useState(0);
  const [rows, setRows] = useState<ReportRow[]>([]);

  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const frames = useRef<Partial<Record<AppName, HTMLIFrameElement | null>>>({});
  const targetRef = useRef<HTMLElement | null>(null);
  const passRef = useRef(false);
  const runRef = useRef(0);
  const live = useRef({ at, phase, scene });
  live.current = { at, phase, scene };

  const wide = stage.w >= WIDE;
  const step = steps[at];

  /* ----- sizes ----- */
  const phone = scene.who === "guest";
  const frame: Box = (() => {
    if (!wide) return { x: 0, y: 0, w: stage.w, h: stage.h };
    if (!phone) return { x: 0, y: 0, w: stage.w, h: stage.h };
    const h = Math.min(stage.h, 800);
    const w = Math.min(390, Math.round(h * 0.52));
    return { x: Math.round(stage.w / 2 - w / 2 - 150), y: Math.round((stage.h - h) / 2), w, h };
  })();
  /** Studio host screens keep their desktop layout. */
  const studioDesk = scene.app === "studio" && !phone;
  const vw = studioDesk ? Math.max(STUDIO_WIDTH, frame.w) : frame.w;
  const zoomed = studioDesk && !wide;
  const scale = zoomed ? 0.84 : frame.w / vw || 1;
  const vh = zoomed ? Math.max(Math.round(frame.h / scale), 620) : Math.round(frame.h / scale);

  useEffect(() => setMounted(true), []);
  useLayoutEffect(() => {
    if (!mounted || !stageRef.current) return;
    const el = stageRef.current;
    const measure = () => setStage((s) => (s.w === el.clientWidth && s.h === el.clientHeight ? s : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mounted]);

  /* ----- what steps can do ----- */
  const api = useCallback(async (app: AppName, alive: () => boolean) => {
    for (let i = 0; i < 300; i++) {
      if (!alive()) throw new Cancelled();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = (frames.current[app]?.contentWindow as any)?.__tour;
      if (t) return t;
      await sleep(80);
    }
    throw new Error(`The ${app} screen did not load`);
  }, []);

  const makeCtx = useCallback((run: number, fast: boolean): Ctx => {
    const alive = () => runRef.current === run;
    const check = () => { if (!alive()) throw new Cancelled(); };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = (app: AppName) => frames.current[app]?.contentWindow as any;
    const doc = () => win(live.current.scene.app)?.document as Document | undefined;
    const quick = fast || reducedMotion();
    const c: Ctx = {
      fast,
      get dash() { return win("dash")?.__tour; },
      get studio() { return win("studio")?.__tour; },
      find: (s, text) => findIn(doc(), s, text),
      need: async (s, text) => {
        for (let i = 0; i < 260; i++) {
          check();
          const el = c.find(s, text);
          if (el) return el;
          await sleep(fast ? 8 : 25);
        }
        throw new Error(`Tour: "${s}" ${text || ""} is not on the screen`);
      },
      click: async (s, text) => {
        const el = await c.need(s, text);
        press(el);
        await sleep(0);
      },
      type: async (s, text) => {
        const el = (await c.need(s)) as HTMLInputElement;
        const say = (v: string, type: string) => { el.value = v; el.dispatchEvent(new Event(type, { bubbles: true })); };
        centre(el, !quick);
        if (!quick) for (let i = 2; i < text.length; i += 2) { check(); say(text.slice(0, i), "input"); await sleep(26); }
        say(text, "input");
        say(text, "change");
      },
      open: async (hash) => {
        const app = live.current.scene.app;
        const w = win(app);
        w.__tour.go(hash);
        for (let i = 0; i < 120 && w.location.hash.slice(1) !== hash; i++) { check(); await sleep(8); }
        if (app === "dash") for (let i = 0; i < 120 && w.__tour.route !== hash; i++) { check(); await sleep(8); }
        await sleep(fast ? 0 : 60);
      },
      pause: async (ms) => { await sleep(fast ? 0 : reducedMotion() ? Math.min(ms, 300) : ms); check(); },
    };
    return c;
  }, []);

  /** A click made by the tour itself, let through the guard. */
  function press(el: HTMLElement) {
    passRef.current = true;
    try { el.click(); } finally { passRef.current = false; }
  }

  /** Brings step `i` on screen. */
  const show = useCallback(async (i: number, c: Ctx, first = false) => {
    const s = steps[i];
    const cur = live.current.scene;
    targetRef.current = null;
    const app = s.app || cur.app;
    const chat = s.chat ? s.chat(c) : null;
    const next: Scene = { app, who: s.who, chat, report: !!s.report };
    const cut = first || app !== cur.app || s.who !== cur.who || !!chat !== !!cur.chat;
    if (cut) c.dash?.clearToasts?.();
    if (cut && !c.fast) { setSwap(true); await sleep(reducedMotion() || first ? 0 : 190); }
    if (s.report) setRows([...c.studio.state.requests]);
    live.current.scene = next;
    setScene(next);
    // Let the frame take its new size before the screen is prepared
    await sleep(c.fast ? 0 : 40);
    if (s.hash) await c.open(typeof s.hash === "string" ? s.hash : s.hash(c));
    if (cut && !c.fast) { setSwap(false); }
    if (!c.fast) setAt(i);
    await s.before?.(c);
    if (s.target && s.target !== "chat" && s.target !== "report") {
      const [sel, text] = Array.isArray(s.target) ? s.target : [s.target];
      const el = await c.need(sel, text);
      if (!c.fast) {
        // On phones a step can ask for something else to be in view next to the highlighted control
        const extra = s.see && stageRef.current!.clientWidth < WIDE ? c.find(s.see) : null;
        centre(extra || el, !reducedMotion(), extra ? 0.3 : 0.5);
      }
      targetRef.current = el;
    }
    if (!s.target) document.querySelector(".tp-frame")?.scrollTo?.(0, 0);
  }, [steps]);

  const perform = useCallback(async (i: number, c: Ctx, hit?: Element) => {
    const s = steps[i];
    if (s.act) await s.act(c, hit);
    else if (s.target && s.target !== "chat") {
      const [sel, text] = Array.isArray(s.target) ? s.target : [s.target];
      await c.click(sel, text);
    }
    await s.after?.(c);
  }, [steps]);

  const fail = useCallback((e: unknown) => {
    if (e instanceof Cancelled) return;
    console.error(e);
    setPhase("failed");
  }, []);

  /** Goes to any step: forward by one plays it, anything else replays the tour up to there. */
  const jump = useCallback(async (to: number) => {
    const run = ++runRef.current;
    const alive = () => runRef.current === run;
    targetRef.current = null;
    setPhase("loading");
    setSwap(true);
    setAt(to);
    try {
      const apps = new Set<AppName>([tour.app, ...steps.slice(0, to + 1).flatMap((s) => (s.app ? [s.app] : []))]);
      for (const a of apps) (await api(a, alive)).reset(tour.slug);
      await sleep(60);
      const c = makeCtx(run, true);
      for (let i = 0; i < to; i++) { await show(i, c); await perform(i, c); }
      for (const a of apps) if (a === "dash") c.dash.clearToasts();
      await show(to, makeCtx(run, false), true);
      if (alive()) setPhase("ready");
    } catch (e) { fail(e); }
  }, [api, fail, makeCtx, perform, show, steps, tour]);

  const advance = useCallback(async (hit?: Element) => {
    if (live.current.phase !== "ready") return;
    const i = live.current.at;
    const run = ++runRef.current;
    live.current.phase = "busy";
    setPhase("busy");
    const c = makeCtx(run, false);
    const el = targetRef.current;
    targetRef.current = null;
    el?.ownerDocument.defaultView?.getSelection()?.removeAllRanges();
    try {
      await perform(i, c, hit);
      if (i === steps.length - 1) {
        track("tour_finish", { product: tour.slug });
        setPhase("done");
        return;
      }
      const next = steps[i + 1];
      if (next.app === "studio") await api("studio", () => runRef.current === run);
      await show(i + 1, c);
      if (runRef.current === run) setPhase("ready");
    } catch (e) { fail(e); }
  }, [api, fail, makeCtx, perform, show, steps, tour.slug]);

  /* ----- start ----- */
  const started = useRef(false);
  useEffect(() => {
    if (!mounted || !stage.w || started.current) return;
    started.current = true;
    track("tour_start", { product: tour.slug });
    void jump(0);
  }, [mounted, stage.w, jump, tour.slug]);
  // The web check-in tour ends in the Experience Book: load that screen once the first one is up
  const [second, setSecond] = useState(false);
  useEffect(() => { if (phase === "ready") setSecond(true); }, [phase]);
  const apps = useMemo(() => [...new Set<AppName>([tour.app, ...steps.flatMap((s) => (s.app ? [s.app] : []))])], [steps, tour.app]);
  // Loaded late means it missed the reset done by jump()
  const loaded = useCallback(async (app: AppName) => {
    if (app === tour.app) return;
    try { (await api(app, () => true)).reset(tour.slug); } catch { /* shown when a step needs it */ }
  }, [api, tour]);
  useEffect(() => () => { runRef.current++; started.current = false; }, []);
  useEffect(() => { document.title = `${tour.title} tour | Mehmaaan`; }, [tour.title]);

  /* ----- only the highlighted control reacts inside the screens ----- */
  const drawn = useRef(false);
  const guard = useCallback((app: AppName) => {
    const win = frames.current[app]?.contentWindow;
    if (!win) return;
    const inTarget = (e: Event) => {
      const t = targetRef.current;
      return !!t && t.ownerDocument === win.document && t.contains(e.target as Node);
    };
    const onEvent = (e: Event) => {
      if (passRef.current || !e.isTrusted) return;
      const s = steps[live.current.at];
      const inside = inTarget(e) && live.current.phase === "ready";
      if (s.draw && inside && /^pointer|^touch/.test(e.type)) {
        if (e.type === "pointerdown") drawn.current = true;
        return;
      }
      if (e.type === "keydown") {
        const k = (e as KeyboardEvent).key;
        if (["Tab", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(k)) return;
        if (inside && (k === "Enter" || k === " ")) { e.preventDefault(); e.stopImmediatePropagation(); void advance(e.target as Element); return; }
        e.preventDefault(); e.stopImmediatePropagation(); return;
      }
      if (e.type === "click") {
        e.preventDefault(); e.stopImmediatePropagation();
        if (s.draw) return;
        if (inside) {
          // A tap between two stars counts for the nearest one
          const x = (e as MouseEvent).clientX;
          const off = (el: Element) => { const r = el.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - x); };
          const stars = [...targetRef.current!.querySelectorAll("[data-n]")].sort((a, b) => off(a) - off(b));
          void advance(stars[0] || (e.target as Element));
        }
        else if (live.current.phase === "ready" && targetRef.current) setNudge((n) => n + 1);
        return;
      }
      if (e.type === "mousedown" || e.type === "dblclick" || e.type === "contextmenu" || e.type === "dragstart") e.preventDefault();
      e.stopImmediatePropagation();
    };
    for (const t of ["click", "dblclick", "mousedown", "mouseup", "pointerdown", "pointermove", "touchstart", "touchend", "keydown", "contextmenu", "dragstart", "submit"])
      win.addEventListener(t, onEvent, { capture: true });
    win.addEventListener("pointerup", (e) => {
      if (!e.isTrusted) return;
      const s = steps[live.current.at];
      if (s.draw && drawn.current) {
        drawn.current = false;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const g = (win as any).__tour?.GU;
        // The pad marks itself as signed once enough was drawn
        window.setTimeout(() => { if (g?.d?.sign) void advance(); }, 350);
      }
    }, { capture: true });
  }, [advance, steps]);

  /* ----- highlight and guide card follow the target ----- */
  useEffect(() => {
    if (!mounted) return;
    let raf = 0;
    let last = "";
    let cam = { x: 0, y: 0 };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const st = stageRef.current, fr = frameRef.current, ring = ringRef.current, card = cardRef.current;
      if (!st || !fr || !ring || !card) return;
      const s = live.current.scene;
      const iframe = frames.current[s.app];
      let el = targetRef.current;
      const spec = steps[live.current.at].target;
      const on = live.current.phase === "ready";
      if (on && (spec === "chat" || spec === "report")) el = overlayRef.current?.querySelector<HTMLElement>(spec === "chat" ? "[data-tour-link]" : "[data-tour-report]") || null;
      // Screens redraw themselves: find the control again when its element was replaced
      if (on && spec && el && !el.isConnected) {
        const [sel, text] = Array.isArray(spec) ? spec : [spec];
        el = findIn(iframe?.contentDocument, sel, text);
        if (el) targetRef.current = el;
      }
      const sr = st.getBoundingClientRect();
      const inFrame = !!el && el.ownerDocument !== document;
      let r = el?.getBoundingClientRect();

      // Phones: pan the desktop Studio so the highlighted part is in view
      if (iframe && s.app === "studio") {
        const zoom = Number(iframe.dataset.zoom || 0);
        if (zoom) {
          const busy = live.current.phase === "busy" ? steps[live.current.at].watch : undefined;
          const near = busy ? findIn(iframe.contentDocument, busy) : inFrame ? el!.closest<HTMLElement>("[role=dialog]") || el : null;
          const r = near?.getBoundingClientRect();
          if (r?.width) {
            const minX = Math.min(0, st.clientWidth - iframe.clientWidth * zoom);
            const minY = Math.min(0, st.clientHeight - iframe.clientHeight * zoom);
            const cx = r.width * zoom > st.clientWidth ? -r.left * zoom + 12 : st.clientWidth / 2 - (r.left + r.width / 2) * zoom;
            cam = { x: Math.max(minX, Math.min(0, cx)), y: Math.max(minY, Math.min(0, st.clientHeight / 2 - (r.top + r.height / 2) * zoom)) };
          }
          iframe.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${zoom})`;
        }
      }

      let box: Box | null = null;
      if (el && r && r.width) {
        const clip = inFrame ? scroller(el)?.getBoundingClientRect() : null;
        if (clip) {
          const top = Math.max(r.top, clip.top), bottom = Math.min(r.bottom, clip.bottom);
          r = new DOMRect(r.left, top, r.width, Math.max(0, bottom - top));
        }
        if (inFrame && iframe) {
          const ir = iframe.getBoundingClientRect();
          const k = ir.width / iframe.clientWidth;
          box = { x: ir.left - sr.left + r.left * k, y: ir.top - sr.top + r.top * k, w: r.width * k, h: r.height * k };
        } else box = { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height };
      }
      const fb = { x: fr.offsetLeft, y: fr.offsetTop, w: fr.offsetWidth, h: fr.offsetHeight };
      if (box) {
        // Keep the highlight inside the frame
        const p = 6;
        const x1 = Math.max(fb.x + 3, box.x - p), y1 = Math.max(fb.y + 3, box.y - p);
        const x2 = Math.min(fb.x + fb.w - 3, box.x + box.w + p), y2 = Math.min(fb.y + fb.h - 3, box.y + box.h + p);
        box = x2 - x1 > 8 && y2 - y1 > 8 ? { x: x1, y: y1, w: x2 - x1, h: y2 - y1 } : null;
      }
      const isWide = st.clientWidth >= WIDE;
      const cw = card.offsetWidth, ch = card.offsetHeight;
      const key = [box?.x, box?.y, box?.w, box?.h, fb.x, fb.w, fb.h, cw, ch, isWide, s.who, st.clientWidth, st.clientHeight].map((n) => (typeof n === "number" ? Math.round(n) : n)).join();
      if (key === last) return;
      last = key;
      ring.style.opacity = box ? "1" : "0";
      if (box) {
        ring.style.transform = `translate(${box.x - fb.x}px, ${box.y - fb.y}px)`;
        ring.style.width = box.w + "px";
        ring.style.height = box.h + "px";
      }
      if (!isWide) { card.style.transform = ""; return; }
      const W = st.clientWidth, H = st.clientHeight, gap = 20;
      const clampY = (y: number) => Math.max(16, Math.min(H - ch - 16, y));
      const clampX = (x: number) => Math.max(16, Math.min(W - cw - 16, x));
      let x = W - cw - 24, y = H - ch - 24;
      if (s.who === "guest") {
        x = fb.x + fb.w + 44;
        y = clampY(box ? box.y + box.h / 2 - ch / 2 : H / 2 - ch / 2);
      } else if (box) {
        if (box.x + box.w + gap + cw < W - 12) { x = box.x + box.w + gap; y = clampY(box.y + box.h / 2 - ch / 2); }
        else if (box.x - gap - cw > 12) { x = box.x - gap - cw; y = clampY(box.y + box.h / 2 - ch / 2); }
        else if (box.y + box.h + gap + ch < H - 12) { x = clampX(box.x + box.w - cw); y = box.y + box.h + gap; }
        else if (box.y - gap - ch > 12) { x = clampX(box.x + box.w - cw); y = box.y - gap - ch; }
      } else { x = (W - cw) / 2; y = (H - ch) / 2; }
      card.style.transform = `translate(${Math.round(x)}px, ${Math.round(y + st.offsetTop)}px)`;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mounted, steps]);

  useEffect(() => { if (phase === "ready") nextRef.current?.focus({ preventScroll: true }); }, [phase, at]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") void advance();
      if (e.key === "ArrowLeft" && live.current.at > 0 && live.current.phase === "ready") void jump(live.current.at - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, jump]);

  const done = phase === "done";
  const others = TOURS.filter((t) => t.slug !== tour.slug);
  const nextTour = TOURS[(TOURS.indexOf(tour) + 1) % TOURS.length];
  const chapterAt = chapters.indexOf(step.chapter);

  return (
    <div className="mh tp">
      <header className="tp-top">
        <Link to="/" className="tp-brand" aria-label="mehmaaan home"><span className="mh-mark">म</span><span className="tp-word">mehmaaan</span></Link>
        <nav className="tp-tabs" aria-label="Product tours">
          {TOURS.map((t) => <Link key={t.slug} to={tourPath(t.slug)} replace aria-current={t === tour ? "page" : undefined}>{t.tab}</Link>)}
        </nav>
        <div className="tp-end">
          <Link className="mh-btn tp-demo" to="/demo">Book a demo</Link>
          <Link className="tp-x" to={TOURS_PATH} aria-label="Close the tour" title="Close the tour">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
          </Link>
        </div>
      </header>

      <ol className="tp-chapters" aria-label="Chapters">
        {chapters.map((ch, i) => {
          const mine = steps.map((s, n) => [s, n] as const).filter(([s]) => s.chapter === ch).map(([, n]) => n);
          const fill = done || at > mine[mine.length - 1] ? 1 : at < mine[0] ? 0 : (at - mine[0] + 1) / (mine.length + 0.001);
          return (
            <li key={ch}>
              <button type="button" onClick={() => void jump(mine[0])} aria-current={!done && i === chapterAt ? "step" : undefined} aria-label={`Go to ${ch}`}>
                <i><b style={{ transform: `scaleX(${Math.min(1, fill)})` }} /></i>
                <span>{ch}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <main className="tp-stage" ref={stageRef} data-wide={wide || undefined} aria-label={`${tour.title} tour`}>
        <div ref={frameRef} className={`tp-frame${wide && phone ? " phone" : ""}${swap ? " out" : ""}`} style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}>
          {mounted && apps.map((a) => {
            if (a !== tour.app && !second) return null;
            const on = a === scene.app;
            return (
              <iframe
                key={a}
                ref={(el) => { frames.current[a] = el; }}
                src={asset(SRC[a])}
                title={a === "dash" ? "Mehmaaan with sample data" : "Experience Book with sample data"}
                data-zoom={on && zoomed ? scale : undefined}
                onLoad={() => { guard(a); void loaded(a); }}
                style={{ visibility: on && !scene.chat ? "visible" : "hidden", width: on ? vw : frame.w, height: on ? vh : frame.h, transform: on && !zoomed && scale !== 1 ? `scale(${scale})` : on && zoomed ? undefined : "none" }}
              />
            );
          })}
          <div ref={overlayRef} className="tp-over" hidden={!scene.chat && !scene.report}>
            {scene.chat ? <ChatScreen chat={scene.chat} onOpen={() => void advance()} /> : null}
            {scene.report ? <MonthReport rows={rows} onNext={() => void advance()} /> : null}
          </div>
          <div ref={ringRef} className="tp-ring" aria-hidden="true"><i key={nudge} className={nudge ? "bump" : ""} /></div>
        </div>
        {phase === "loading" ? <p className="tp-load" role="status"><span className="mh-mark">म</span>Setting up the tour…</p> : null}
        {phase === "failed" ? (
          <div className="tp-sheet" role="alert">
            <h2>The tour didn’t load</h2>
            <p>Check your connection, then try again.</p>
            <div className="tp-row"><button type="button" className="mh-btn" onClick={() => window.location.reload()}>Try again</button><Link className="mh-btn ghost" to="/demo">Book a demo</Link></div>
          </div>
        ) : null}
        {done ? (
          <div className="tp-sheet" role="dialog" aria-label="Tour finished">
            <h2>{tour.end.title}</h2>
            <p>{tour.end.body}</p>
            <div className="tp-row">
              <button type="button" className="mh-btn" onClick={() => navigate("/demo")}>Book a demo</button>
              <Link className="mh-btn ghost" to={tourPath(nextTour.slug)} replace>Next: {nextTour.tab}</Link>
            </div>
            <div className="tp-more">
              {others.filter((t) => t !== nextTour).map((t) => <Link key={t.slug} to={tourPath(t.slug)} replace>{t.tab} tour</Link>)}
              <button type="button" onClick={() => void jump(0)}>Play this again</button>
            </div>
          </div>
        ) : null}
      </main>

      <section ref={cardRef} className={`tp-card${done || phase === "failed" || (phase === "loading" && wide) ? " off" : ""}`} aria-label="Tour guide" inert={done || phase === "failed"}>
        <p className={`tp-who ${step.who}`}>{step.who === "host" ? "You’re the host" : "You’re the guest"}</p>
        <div aria-live="polite">
          <h2>{rupees(step.title)}</h2>
          <p className="tp-body">{step.body}</p>
        </div>
        <div className="tp-row">
          <button type="button" className="tp-back" onClick={() => void jump(at - 1)} disabled={at === 0 || phase !== "ready"} aria-label="Back one step">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 4 6 9l5 5" /></svg>
          </button>
          <button ref={nextRef} type="button" className="mh-btn tp-next" onClick={() => void advance()} disabled={phase !== "ready"}>{step.cta || "Next"}</button>
          <span className="tp-count">{at + 1} of {steps.length}</span>
        </div>
      </section>
    </div>
  );
}
