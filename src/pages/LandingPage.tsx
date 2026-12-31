import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { EarlyAccessModal } from "./EarlyAccessModal";
import "../landing.css";
import "../landing-v2.css";
import "../landing-v3.css";
import "../landing-v4.css";
import { asset } from "../lib";
import { SiteFooter } from "../SiteFooter";
import { SiteHeader } from "../SiteHeader";
import { VIDEOS_PATH } from "../products";
import { useFloat } from "../useFloat";


/* Bold arrow that drifts up-right to nudge the click */
export function NudgeArrow() {
  return (
    <svg className="mv-nudge" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M4.5 13.5L13 5M13 5H6.5M13 5V11.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Small line icons (24 x 24, stroke) */
const PATHS: Record<string, ReactNode> = {
  wifi: <><path d="M5 12.5a10 10 0 0 1 14 0" /><path d="M8.5 16a5 5 0 0 1 7 0" /><path d="M2 9a15 15 0 0 1 20 0" /><circle cx="12" cy="19.5" r="1" fill="currentColor" /></>,
  food: <><path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10" /><path d="M17 21V3c-2 1-3.5 3.5-3.5 7 0 2 1.5 3 3.5 3" /></>,
  mountain: <><path d="m3 20 6.5-11 4 6.5 2.5-3.5L21 20Z" /><circle cx="17" cy="6" r="2" /></>,
  car: <><path d="M5 16V11l2-5h10l2 5v5" /><path d="M3 16h18v3H3z" /><circle cx="7.5" cy="13.5" r=".6" fill="currentColor" /><circle cx="16.5" cy="13.5" r=".6" fill="currentColor" /></>,
  upgrade: <><circle cx="12" cy="12" r="9" /><path d="m8 12 4-4 4 4M12 8v8" /></>,
  handshake: <><path d="m3 12 4-4 4 2 3-2 4 1 3 3" /><path d="m7 14 3 3c.6.6 1.4.6 2 0l5-5" /><path d="m10 13 2 2" /></>,
  star: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.4l6.1-.8Z" />,
  home: <><path d="M4 11 12 4l8 7" /><path d="M6 10v10h12V10" /></>,
  drop: <path d="M12 3.5c3.5 4.2 6 7.4 6 10.5a6 6 0 0 1-12 0c0-3.1 2.5-6.3 6-10.5Z" />,
  wrench: <path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 1-2-2Z" />,
  bag: <><rect x="5" y="8" width="14" height="12" rx="2" /><path d="M9 8V5h6v3M9 20v1M15 20v1" /></>,
  towel: <><path d="M6 4h12v16H6z" /><path d="M6 15h12M9 18h6" /></>,
  palette: <><path d="M12 3a9 9 0 0 0 0 18c1.4 0 2-1 2-2 0-1.5-1.5-1.8-1.5-3s1-2 2.5-2H18a3 3 0 0 0 3-3c0-4.4-4-8-9-8Z" /><circle cx="8" cy="11" r="1" fill="currentColor" /><circle cx="12" cy="7.5" r="1" fill="currentColor" /><circle cx="16" cy="10" r="1" fill="currentColor" /></>,
  book: <><path d="M4 5c3-1 5.5-1 8 1 2.5-2 5-2 8-1v14c-3-1-5.5-1-8 1-2.5-2-5-2-8-1Z" /><path d="M12 6v14" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  replay: <><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v5h5" /></>,
  shield: <><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6Z" /><path d="m9 12 2 2 4-4" /></>,
  bell: <><path d="M4 18h16" /><path d="M6 18a6 6 0 0 1 12 0" /><path d="M12 9V7" /><circle cx="12" cy="6" r="1" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  key: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l2 2M15 8l2 2" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  map: <><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11Z" /><circle cx="12" cy="10" r="2.2" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  inbox: <><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5 5h14l2 8v6H3v-6Z" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" /></>,
  pen: <path d="M4 20h4L19 9l-4-4L4 16Z" />,
  layout: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></>,
  fire: <><path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .5 2 1.5 3 2.5 3-1-3 0-6 0-8Z" /></>,
  pool: <><path d="M3 18c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0" /><path d="M8 15V5a2 2 0 0 1 4 0M16 15V5a2 2 0 0 0-4 0M8 9h8" /></>,
  scooter: <><circle cx="6" cy="17" r="2.5" /><circle cx="18" cy="17" r="2.5" /><path d="M8.5 17H15l2-7h3M17 10l-1-4h-3" /><path d="M4 13h6l1 4" /></>,
  megaphone: <><path d="M4 10v4h3l8 4V6L7 10Z" /><path d="M18 9a4 4 0 0 1 0 6" /></>,
  send: <path d="M21 3 10 14M21 3l-7 18-4-7-7-4Z" />,
  gift: <><rect x="3.5" y="9" width="17" height="4" /><path d="M5 13v8h14v-8M12 9v12" /><path d="M12 9S10.5 4 8 4.5 7 9 12 9Zm0 0s1.5-5 4-4.5S17 9 12 9Z" /></>,
  sparkle: <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z" />,
};
function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg className="m3-ic" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

/* Adds .in to [data-rv] elements as they scroll into view */
export function useReveal() {
  useEffect(() => {
    document.querySelector(".m3")?.classList.add("rv-on");
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-rv]"));
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    // Plays once per page load: after a block has revealed, it stays revealed
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.15) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: [0, 0.15] });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

export function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(m.matches);
    const f = () => setR(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return r;
}

/* ---------------- Hero: one link, four moments ---------------- */

const MOMENTS = [
  { key: "checkin", label: "Check in", note: "Before arrival" },
  { key: "portal", label: "Explore the stay", note: "On arrival" },
  { key: "extras", label: "Book extras", note: "During the stay" },
  { key: "back", label: "Come back", note: "After checkout" },
] as const;

/* Grey bars that stand in for text inside the product mockups, one bar per width.
   tone "lt" is for dark backgrounds and photos, "dk" for a stronger line such as a name */
function Ln({ w, tone = "" }: { w: string | string[]; tone?: "" | "lt" | "dk" }) {
  return <>{(Array.isArray(w) ? w : [w]).map((x, i) => <i key={i} className={`ln ${tone}`} style={{ width: x }} aria-hidden="true" />)}</>;
}

function ScreenCheckin() {
  return (
    <div className="m3-scr m3-ci">
      <div className="m3-ci-top"><Photo id="1566073771259-6a8506099945" w={120} className="m3-logo m4-logo-ph" /><div><b>Web check-in</b><Ln w="70px" /></div></div>
      <div className="m3-bar"><i /></div>
      <div className="m4-fl"><Ln w="52px" /><span className="m3-field"><Ln w="84px" tone="dk" /></span></div>
      <div className="m4-fl"><Ln w="72px" /><span className="m3-field"><Ln w="104px" tone="dk" /><em className="m3-ok"><Icon name="check" size={13} /></em></span></div>
      <div className="m4-fl"><Ln w="60px" /><span className="m3-field m3-up"><Icon name="shield" size={14} /><Ln w="92px" tone="dk" /><em className="m3-ok"><Icon name="check" size={13} /></em></span></div>
      <div className="m4-fl"><Ln w="48px" /><span className="m3-field m3-sign"><svg viewBox="0 0 160 36" aria-hidden="true"><path className="m3-ink" d="M6 26c10-14 16-20 20-14s-6 16 2 12 12-18 18-14-2 14 6 12 10-10 16-10 6 10 14 8 12-8 22-10 18 4 36-2" /></svg></span></div>
      <span className="m3-pbtn">Finish check-in</span>
    </div>
  );
}

function ScreenPortal() {
  return (
    <div className="m3-scr m3-po">
      <div className="m3-po-hero">
        <Photo id="1566073771259-6a8506099945" w={600} className="m4-bgphoto" />
        <b>Welcome, Riya</b>
        <Ln w="110px" tone="lt" />
      </div>
      <div className="m3-po-grid">
        {["wifi", "food", "fire", "scooter", "pool", "bell"].map((i) => <span key={i}><Icon name={i} size={19} /><Ln w="32px" /></span>)}
      </div>
      <div className="m3-po-wifi"><Icon name="wifi" size={16} /><div><Ln w={["54px", "92px"]} tone="lt" /></div></div>
      <div className="m3-po-row"><Icon name="clock" size={15} /><Ln w="150px" /></div>
    </div>
  );
}

function ScreenExtras() {
  const cards: [string, string, string][] = [["1584132967334-10e028bd69f7", "86px", "64px"], ["1475483768296-6163e08872a1", "70px", "52px"], ["1449965408869-eaa3f722e40d", "78px", "60px"], ["1495474472287-4d71bcdd2085", "82px", "48px"]];
  return (
    <div className="m3-scr m3-ex">
      <div className="m3-ex-head"><b>Make it special</b></div>
      {cards.map(([ph, a, b], i) => (
        <div className={`m3-ex-card${i === 1 ? " hot" : ""}`} key={ph}>
          <Photo id={ph} w={160} className="ph" /><div><Ln w={a} tone="dk" /><Ln w={b} /></div>
          <em className={i === 1 ? "m3-reqpill" : "m4-pill"}>{i === 1 ? <><Icon name="check" size={11} /> Requested</> : null}</em>
        </div>
      ))}
      <div className="m3-ex-foot"><Icon name="inbox" size={14} /><Ln w="66px" tone="lt" /><span>1</span></div>
    </div>
  );
}

function ScreenBack() {
  return (
    <div className="m3-scr m4-wa">
      <div className="m4-wa-top"><Photo id="1566073771259-6a8506099945" w={120} className="m4-wa-av" /><div><Ln w={["76px", "50px"]} tone="lt" /></div></div>
      <div className="m4-wa-body">
        <div className="m4-wa-in"><Ln w={["150px", "104px"]} /><span className="m4-wa-btn">Rate your stay</span></div>
        <div className="m4-wa-out"><span className="m4-wa-stars">★★★★★</span><Ln w="112px" /></div>
        <div className="m4-wa-in m4-wa-camp"><Photo id="1520250497591-112f2f40a3f4" w={400} /><Ln w="96px" tone="dk" /><Ln w={["170px", "124px"]} /><span className="m4-wa-btn">Book direct</span></div>
        <div className="m4-wa-out"><Ln w="122px" /></div>
      </div>
    </div>
  );
}

const SCREENS = [ScreenCheckin, ScreenPortal, ScreenExtras, ScreenBack];

function HeroPhone({ reduced }: { reduced: boolean }) {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || reduced) return;
    const t = window.setTimeout(() => setStep((s) => (s + 1) % MOMENTS.length), 3800);
    return () => window.clearTimeout(t);
  }, [step, paused, reduced]);

  return (
    <div className="m3-hv" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="m3-arch" aria-hidden="true" data-float="-0.12"><div className="m3-arch-jaali" /></div>
      <div className="m3-phone" data-float="0.04" role="img" aria-label={`Guest phone, sample screen: ${MOMENTS[step].label}`}>
        <div className="m3-notch" />
        <div className="m3-url"><Icon name="link" size={11} /><Ln w="84px" /></div>
        <div className="m3-screens">
          {SCREENS.map((S, i) => (
            <div key={i} className={`m3-slide${i === step ? " on" : ""}${i < step ? " past" : ""}`} aria-hidden={i !== step}>
              <S />
            </div>
          ))}
        </div>
      </div>
      <div className={`m3-chip m3-chip-wa${step === 0 ? " show" : ""}`} data-float="0.16">
        <div className="from"><i />WhatsApp</div><Ln w={["150px", "104px"]} />
      </div>
      <div className={`m3-chip m3-chip-same${step === 1 ? " show" : ""}`} data-float="0.16">
        <strong>Checked in</strong><Ln w="116px" />
      </div>
      <div className={`m3-chip m3-chip-req${step === 2 ? " show" : ""}`} data-float="0.16">
        <span className="dot" /><div><strong>New request</strong><Ln w="84px" /></div><em>Confirm</em>
      </div>
      <div className={`m3-chip m3-chip-back${step === 3 ? " show" : ""}`} data-float="0.16">
        <strong>Offer sent</strong><Ln w="124px" />
      </div>
      <div className="m3-steps" role="tablist" aria-label="Guest journey">
        {MOMENTS.map((m, i) => (
          <button key={m.key} role="tab" aria-selected={i === step} className={i === step ? "on" : ""} type="button" onClick={() => { setStep(i); setPaused(true); }}>
            <small>0{i + 1}</small>{m.label}
            <i style={{ animationDuration: paused || reduced ? "0s" : "3.8s" }} />
          </button>
        ))}
      </div>
    </div>
  );
}


/* Unsplash photo with an illustrated fallback when it can't load */
const un = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
function Photo({ id, alt = "", className = "", w }: { id: string; alt?: string; className?: string; w?: number }) {
  const [bad, setBad] = useState(false);
  return (
    <span className={`m4-photo ${className}`}>
      {!bad ? <img src={un(id, w)} alt={alt} loading="lazy" onError={() => setBad(true)} /> : null}
    </span>
  );
}

/* Counts up to a number when it scrolls into view */
export function Count({ to, prefix = "", suffix = "", decimals = 0, reduced }: { to: number; prefix?: string; suffix?: string; decimals?: number; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) { setV(to); return; }
    setV(0);
    let raf = 0;
    // Counts up once per page load, the first time the number is half on screen
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || e.intersectionRatio < 0.5) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1400); const m = 10 ** decimals; setV(Math.round(to * m * (1 - Math.pow(1 - k, 3))) / m); if (k < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, { threshold: [0, 0.5] });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, decimals, reduced]);
  return <span ref={ref}>{prefix}{v.toFixed(decimals)}{suffix}</span>;
}

function useInView<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Becomes true the first time the block is on screen and stays true: demos play once per page load
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && e.intersectionRatio >= threshold) { setSeen(true); io.disconnect(); }
    }, { threshold: [0, threshold] });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

/* ---------------- Web check-in ---------------- */

function CheckinMock({ reduced }: { reduced: boolean }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const go = seen || reduced;
  const steps = [["Link sent", "send", "96px"], ["Details added", "users", "120px"], ["ID and signature", "shield", "104px"], ["Ready to review", "check", "84px"]];
  return (
    <div className={`m4-ci${go ? " go" : ""}`} ref={ref} data-float="0.09" role="img" aria-label="Sample check-in timeline for one booking">
      <div className="m4-ci-top">
        <div><Ln w="112px" tone="dk" /><Ln w="80px" /></div>
        <span className="m4-ci-status">Needs review</span>
      </div>
      <ol>
        {steps.map(([t, ic, w], i) => (
          <li key={t} style={{ transitionDelay: `${0.25 + i * 0.45}s` }}>
            <span><Icon name={ic} size={14} /></span>
            <div><b>{t}</b><Ln w={w} /></div>
          </li>
        ))}
      </ol>
      <div className="m4-ci-btns"><em><Ln w="70px" /></em><em className="ok">Accept</em></div>
    </div>
  );
}

/* The old way: a paper register at the desk late at night, crossed out once in view */
function DeskScene() {
  const rows = [["62px", "48px", "", ""], ["54px", "40px", "46px", "22px"]];
  return (
    <div className="m4-desk" aria-label="Checking in the old way: a paper register at the desk at 11:42 at night">
      <div className="m4-desk-lamp" aria-hidden="true" />
      <div className="m4-clock"><span aria-hidden="true"><i className="h" /><i className="m" /></span><b>11:42 PM</b></div>
      <div className="m4-queue" data-float="0.03">
        <span className="m4-q-ic" aria-hidden="true"><Icon name="users" size={16} /></span>
        <div><b>3 guests waiting</b><small><i className="m4-pulse" aria-hidden="true" /><Ln w="104px" tone="lt" /></small></div>
        <span className="m4-q-key" aria-hidden="true"><Icon name="key" size={16} /></span>
      </div>
      <div className="m4-register" aria-hidden="true" data-float="0.05">
        <b>Guest register</b>
        <div className="m4-reg-head">{["30px", "28px", "26px", "20px"].map((w) => <span key={w}><Ln w={w} /></span>)}</div>
        {rows.map((r, i) => <div className="m4-reg-row" key={i}>{r.map((w, j) => <span key={j}>{w ? <Ln w={w} tone="dk" /> : null}</span>)}</div>)}
        <svg className="m4-reg-x" viewBox="0 0 300 200" preserveAspectRatio="none"><path d="M18 30 L282 176" /><path d="M282 26 L18 180" /></svg>
      </div>
      <div className="m4-copy" aria-hidden="true" data-float="0.11"><Icon name="shield" size={14} />Photocopy of ID?<Ln w="84px" /></div>
      <div className="m4-stamp" data-float="0.05">Not anymore.</div>
    </div>
  );
}

/* ---------------- Guest portal builder ---------------- */

function ReqBtn({ id, label, name, req, onReq }: { id: string; label: string; name?: string; req: string[]; onReq: (id: string, what: string) => void }) {
  const done = req.includes(id);
  return <button type="button" className={`m4-rb${done ? " done" : ""}`} aria-label={`${done ? "Requested" : label}: ${name || label}`} onClick={() => onReq(id, name || label)} disabled={done}>{done ? <><Icon name="check" size={11} />Requested</> : label}</button>;
}

function PortalSection({ k, req, onReq }: { k: string; req: string[]; onReq: (id: string, what: string) => void }) {
  switch (k) {
    case "announce":
      return <div className="m4-ps m4-ann"><Icon name="megaphone" size={14} /><span><Ln w={["94%", "62%"]} tone="lt" /></span><ReqBtn id="gala" label="Reserve" name="Gala dinner" req={req} onReq={onReq} /></div>;
    case "dining":
      return (
        <div className="m4-ps">
          <h6>Dining</h6>
          <div className="m4-dine">
            <Photo id="1414235077428-338989a2e8c0" w={500} />
            <div><Ln w="82%" tone="dk" /><Ln w="96%" /><ReqBtn id="table" label="Book a table" name="Table at Kaveri" req={req} onReq={onReq} /></div>
          </div>
          <div className="m4-buffet"><span><Ln w="46%" tone="dk" /><Ln w="66%" /></span><span><Ln w="54%" tone="dk" /><Ln w="38%" /></span></div>
        </div>
      );
    case "info":
      return (
        <div className="m4-ps">
          <h6>Good to know</h6>
          <div className="m4-info">
            {[["wifi", "60%"], ["pool", "80%"], ["clock", "50%"], ["shield", "70%"]].map(([ic, w]) => <span key={ic}><Icon name={ic} size={14} /><Ln w={["90%", w]} /></span>)}
          </div>
        </div>
      );
    case "exp":
      return (
        <div className="m4-ps">
          <h6>Experiences</h6>
          <div className="m4-cards">
            <div><Photo id="1475483768296-6163e08872a1" w={400} /><Ln w="78%" tone="dk" /><Ln w="58%" /><ReqBtn id="bonfire" label="Join" name="Bonfire night" req={req} onReq={onReq} /></div>
            <div><Photo id="1555396273-367ea4eb4db5" w={400} /><Ln w="64%" tone="dk" /><Ln w="74%" /><ReqBtn id="bbq" label="Book" name="Estate BBQ" req={req} onReq={onReq} /></div>
          </div>
        </div>
      );
    case "partners":
      return (
        <div className="m4-ps">
          <h6>Local partners</h6>
          <div className="m4-row"><span className="m4-ri"><Icon name="food" size={14} /></span><div><Ln w="72%" tone="dk" /><Ln w="88%" /></div><ReqBtn id="cafe" label="Reserve" name="Kaapi Estate Café" req={req} onReq={onReq} /></div>
          <div className="m4-row"><span className="m4-ri"><Icon name="mountain" size={14} /></span><div><Ln w="84%" tone="dk" /><Ln w="62%" /></div><ReqBtn id="trek" label="Request" name="Sunrise trek" req={req} onReq={onReq} /></div>
          <div className="m4-row"><span className="m4-ri"><Icon name="sparkle" size={14} /></span><div><Ln w="66%" tone="dk" /><Ln w="50%" /></div><ReqBtn id="spa" label="Request" name="Ayurveda spa" req={req} onReq={onReq} /></div>
        </div>
      );
    case "upgrade":
      return (
        <div className="m4-ps">
          <h6>Upgrade your stay</h6>
          <div className="m4-dine">
            <Photo id="1584132967334-10e028bd69f7" w={500} />
            <div><Ln w="88%" tone="dk" /><Ln w="66%" /><ReqBtn id="upg" label="Upgrade" name="Pool Villa upgrade" req={req} onReq={onReq} /></div>
          </div>
        </div>
      );
    case "assist":
      return (
        <div className="m4-ps">
          <h6>Need anything?</h6>
          <div className="m4-assist">
            {[["sparkle", "Housekeeping", "hk"], ["towel", "Extra towels", "tow"], ["drop", "Drinking water", "wat"], ["wrench", "Maintenance", "mnt"], ["bag", "Luggage help", "lug"], ["bell", "Call reception", "rec"]].map(([ic, n, id]) => {
              const done = req.includes(id);
              return <button key={id} type="button" className={done ? "done" : ""} aria-label={n} disabled={done} onClick={() => onReq(id, n)}><span><Icon name={done ? "check" : ic} size={15} /></span><Ln w="34px" /></button>;
            })}
          </div>
        </div>
      );
    case "rentals":
      return (
        <div className="m4-ps">
          <h6>Rentals</h6>
          <div className="m4-rentals">
            {[["1558981806-ec527fa84c39", "Scooter", "scooty"], ["1558981403-c5f9899a28bc", "Motorbike", "rideb"], ["1449965408869-eaa3f722e40d", "Self-drive car", "car"]].map(([ph, n, id]) => (
              <div key={id}><Photo id={ph} w={300} /><div><Ln w="64%" tone="dk" /><Ln w="84%" /></div><span><Ln w="34px" /><ReqBtn id={id} label="Rent" name={n} req={req} onReq={onReq} /></span></div>
            ))}
          </div>
        </div>
      );
    case "story":
      return (
        <div className="m4-ps">
          <h6>Our story</h6>
          <div className="m4-dine">
            <Photo id="1501785888041-af3ef285b470" w={400} />
            <div><Ln w="80%" tone="dk" /><Ln w={["100%", "92%", "96%", "60%"]} /></div>
          </div>
        </div>
      );
    case "promo":
      return (
        <div className="m4-ps m4-promo">
          <Photo id="1520250497591-112f2f40a3f4" w={600} />
          <div><Ln w="34%" tone="lt" /><Ln w="62%" tone="lt" /><ReqBtn id="promo" label="Book now" name="Spa offer" req={req} onReq={onReq} /></div>
        </div>
      );
    case "services":
      return (
        <div className="m4-ps">
          <h6>Make it yours</h6>
          <div className="m4-row"><span className="m4-ri"><Icon name="key" size={14} /></span><div><Ln w="64%" tone="dk" /><Ln w="86%" /></div><ReqBtn id="early" label="Request" name="Early check-in" req={req} onReq={onReq} /></div>
          <div className="m4-row"><span className="m4-ri"><Icon name="gift" size={14} /></span><div><Ln w="74%" tone="dk" /><Ln w="90%" /></div><ReqBtn id="bday" label="Request" name="Birthday surprise" req={req} onReq={onReq} /></div>
        </div>
      );
    case "amenities":
      return (
        <div className="m4-ps">
          <h6>Amenities</h6>
          <div className="m4-amen">
            {["pool", "sparkle", "users", "book", "sun", "food"].map((ic) => <span key={ic}><Icon name={ic} size={16} /><Ln w="34px" /></span>)}
          </div>
        </div>
      );
    case "gallery":
      return (
        <div className="m4-ps">
          <h6>Around the estate</h6>
          <div className="m4-gal">
            {["1470770841072-f978cf4d019e", "1566073771259-6a8506099945", "1584132967334-10e028bd69f7"].map((id) => <Photo key={id} id={id} w={300} />)}
          </div>
        </div>
      );
    case "transfers":
      return (
        <div className="m4-ps">
          <h6>Getting here</h6>
          <div className="m4-row"><span className="m4-ri"><Icon name="car" size={14} /></span><div><Ln w="88%" tone="dk" /><Ln w="70%" /></div><ReqBtn id="air" label="Book" name="Airport transfer" req={req} onReq={onReq} /></div>
        </div>
      );
    case "directions":
      return (
        <div className="m4-ps">
          <h6>Find us</h6>
          <div className="m4-row"><span className="m4-ri"><Icon name="map" size={14} /></span><div><Ln w="60%" tone="dk" /><Ln w="84%" /></div><span className="m4-rb">Directions</span></div>
        </div>
      );
    case "feedback":
      return (
        <div className="m4-ps">
          <h6>How was your stay?</h6>
          <div className="m4-stars">{[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" size={18} />)}</div>
        </div>
      );
    case "rebook":
      return (
        <div className="m4-ps">
          <h6>Come back soon</h6>
          <div className="m4-row"><span className="m4-ri"><Icon name="heart" size={14} /></span><div><Ln w="72%" tone="dk" /><Ln w="88%" /></div><ReqBtn id="again" label="Request" name="Direct booking" req={req} onReq={onReq} /></div>
        </div>
      );
    case "explore":
      return (
        <div className="m4-ps">
          <h6>Our other stays</h6>
          <div className="m4-cards">
            <div><Photo id="1520250497591-112f2f40a3f4" w={400} /><Ln w="60%" tone="dk" /><Ln w="80%" /></div>
            <div><Photo id="1470770841072-f978cf4d019e" w={400} /><Ln w="70%" tone="dk" /><Ln w="56%" /></div>
          </div>
        </div>
      );
    default:
      return null;
  }
}

/* Everything a stay can show: scattered component cards around the live preview */
const COMPONENTS: { name: string; icon: string; sec: string; photo?: string; x: number; y: number; r: number }[] = [
  { name: "Welcome", icon: "home", sec: "welcome", photo: "1566073771259-6a8506099945", x: 41, y: 10, r: -3 },
  { name: "Your brand", icon: "palette", sec: "brand", x: 69, y: 40, r: 3 },
  { name: "Room upgrades", icon: "upgrade", sec: "upgrade", photo: "1584132967334-10e028bd69f7", x: 44, y: 140, r: 2 },
  { name: "Restaurant & menu", icon: "food", sec: "dining", x: 71, y: 170, r: -3 },
  { name: "Wi-Fi & house rules", icon: "wifi", sec: "info", x: 40, y: 270, r: 3 },
  { name: "Amenities", icon: "pool", sec: "amenities", photo: "1520250497591-112f2f40a3f4", x: 68, y: 300, r: -2 },
  { name: "Experiences", icon: "fire", sec: "exp", x: 44, y: 400, r: -3 },
  { name: "Local partners", icon: "handshake", sec: "partners", photo: "1495474472287-4d71bcdd2085", x: 71, y: 430, r: 3 },
  { name: "Scooters & cars", icon: "scooter", sec: "rentals", photo: "1558981806-ec527fa84c39", x: 41, y: 530, r: 2 },
  { name: "Guest assistance", icon: "bell", sec: "assist", x: 44, y: 660, r: -2 },
];

const CURATE = ["extras", "story", "brand", "amenities", "menu", "experiences", "house rules", "local partners"];

/* "Curate your ___": the word changes, so hosts see the portal holds whatever their stay has */
function Curate({ reduced }: { reduced: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % CURATE.length), 1800);
    return () => window.clearInterval(t);
  }, [reduced]);
  return (
    <h2 className="m4-curate">
      <span className="m4-curate-fix">Curate your</span>{" "}
      <span className="m4-curate-w" aria-live="off"><em key={CURATE[i]}>{CURATE[i]}</em></span>
    </h2>
  );
}

const PV_ORDER = ["announce", "story", "upgrade", "promo", "services", "dining", "info", "amenities", "exp", "gallery", "partners", "transfers", "rentals", "assist", "directions", "feedback", "rebook", "explore"];

function PortalShowcase({ head }: { head: ReactNode }) {
  const [req, setReq] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const [active, setActive] = useState("");
  const [flash, setFlash] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const flashT = useRef(0);
  const jump = (k: string, name?: string) => {
    setActive(name || k);
    setFlash("");
    window.clearTimeout(flashT.current);
    requestAnimationFrame(() => setFlash(k));
    flashT.current = window.setTimeout(() => setFlash(""), 1400);
    const box = scroller.current;
    if (!box) return;
    if (k === "brand" || k === "welcome") { box.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const el = box.querySelector<HTMLElement>(`[data-sec="${k}"]`);
    if (el) box.scrollTo({ top: el.offsetTop - 64, behavior: "smooth" });
  };
  const onReq = (id: string, what: string) => {
    setReq((r) => [...r, id]);
    setToast(`${what}: request sent to the hotel`);
    window.setTimeout(() => setToast(""), 2200);
  };
  const pick = (c: (typeof COMPONENTS)[number]) => jump(c.sec, c.name);

  const hl = (k: string) => (flash === k ? " m4-hl" : "");
  return (
    <div className="m4-show" data-rv>
      <div className="m4-show-left">
      {head}
      <div className="m4-cloud" aria-label="Blocks hosts can add to their guest portal">
        {COMPONENTS.map((c, i) => (
          <button
            key={c.name}
            type="button"
            data-name={c.name}
            className={`m4-comp${active === c.name ? " on" : ""}`}
            data-float={[0.05, 0.11, 0.07, 0.13][i % 4]}
            data-float-wide=""
            style={{ ["--r" as string]: `${c.r * 0.6}deg` }}
            onClick={() => pick(c)}
          >
            {c.photo ? <Photo id={c.photo} w={160} className="m4-comp-ph" /> : <span className="m4-comp-ic"><Icon name={c.icon} size={15} /></span>}
            <span><b>{c.name}</b><small><Ln w={`${52 + ((i * 23) % 40)}px`} /></small></span>
          </button>
        ))}
        <div className="m4-comp m4-more" data-float="0.09" data-float-wide="" style={{ ["--r" as string]: "-1deg" }}>
          <span className="m4-comp-ic"><Icon name="plus" size={15} /></span>
          <span><b>And many more…</b><small><Ln w="78px" /></small></span>
        </div>
      </div>
      </div>
      <div className="m4-b-preview">
        <div className="m3-phone m4-phone" data-float="0.05">
          <div className="m3-notch" />
          <div className="m4-pv">
            <div className={`m4-pv-head${hl("brand")}`}><span className="m3-logo">AG</span><b>Amaltas Grove</b><span className="m4-pv-req"><Icon name="inbox" size={14} />{req.length ? <i>{req.length}</i> : null}</span></div>
            <div className="m4-pv-scroll" ref={scroller}>
              <div className={`m4-pv-hero${hl("welcome")}${hl("brand")}`}>
                <Photo id="1566073771259-6a8506099945" w={700} />
                <div><b>Welcome, Riya</b><Ln w="120px" tone="lt" /></div>
              </div>
              {PV_ORDER.map((k) => (
                <div key={k} data-sec={k} className={`m4-pv-in${hl(k)}`}><PortalSection k={k} req={req} onReq={onReq} /></div>
              ))}
              <div className="m4-pv-foot"><Ln w="96px" /></div>
            </div>
            <div className={`m4-toast${toast ? " show" : ""}`}><Icon name="check" size={13} />{toast || "Request sent"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- CRM campaign ---------------- */

const CAMPAIGNS = [
  { tab: "New Year’s Eve", title: "New Year’s Eve at Amaltas Grove", photo: "1520250497591-112f2f40a3f4", count: 128 },
  { tab: "Diwali weekend", title: "Diwali at the Grove", photo: "1566073771259-6a8506099945", count: 86 },
  { tab: "Monsoon escape", title: "Monsoon in Coorg", photo: "1470770841072-f978cf4d019e", count: 54 },
  { tab: "Anniversary", title: "Happy anniversary, from the Grove", photo: "1584132967334-10e028bd69f7", count: 12 },
];

/* Replies are grey bars: width of the name, then of each line of text */
const REPLIES = [["64px", "210px"], ["92px", "168px", "120px"], ["56px", "228px"], ["80px", "150px"]];

function CampaignDemo({ reduced }: { reduced: boolean }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.45);
  const [phase, setPhase] = useState<"draft" | "sending" | "sent">("draft");
  const [shown, setShown] = useState(0);
  const [ci, setCi] = useState(0);
  const timers = useRef<number[]>([]);
  const c = CAMPAIGNS[ci];
  const clear = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  const send = () => {
    clear(); setShown(0); setPhase("sending");
    const at = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, reduced ? 0 : ms));
    at(1500, () => setPhase("sent"));
    REPLIES.forEach((_, i) => at(2300 + i * 1300, () => setShown(i + 1)));
    // 10 seconds after sending, the card resets so the visitor can press Send themselves
    if (!reduced) at(11500, () => { setShown(0); setPhase("draft"); });
  };
  const [press, setPress] = useState(false);
  const [run, setRun] = useState(0);
  const choose = (i: number) => { clear(); setCi(i); setShown(0); setPhase("draft"); setRun((n) => n + 1); };
  /* When the card is on screen (and after picking another campaign) a pointer taps Send by itself */
  useEffect(() => {
    if (!seen) { clear(); return; }
    clear(); setShown(0); setPhase("draft");
    if (reduced) { send(); return; }
    const t1 = window.setTimeout(() => setPress(true), 1200);
    const t2 = window.setTimeout(() => { setPress(false); send(); }, 2300);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); setPress(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, run]);
  const sent = phase === "sent";
  return (
    <div className="m4-crm" ref={ref} data-rv>
      <div className="m4-camp" data-float="0.03">
        <div className="m4-camp-tabs" role="tablist" aria-label="Campaign examples">
          {CAMPAIGNS.map((x, i) => <button key={x.tab} type="button" role="tab" aria-selected={i === ci} className={i === ci ? "on" : ""} onClick={() => choose(i)}>{x.tab}</button>)}
        </div>
        <div className="m4-camp-top">
          <span><Icon name="megaphone" size={15} />Campaign</span>
          <em className={phase}>{phase === "draft" ? "Ready to send" : phase === "sending" ? "Sending…" : "Sent"}</em>
        </div>
        <h4 key={c.title} className="m4-fadein">{c.title}</h4>
        <div className="m4-msg m4-fadein" key={c.tab}>
          <Photo id={c.photo} w={600} />
          <div className="m4-msg-ln"><Ln w={["94%", "100%", "62%"]} /><Ln w="38%" tone="dk" /></div>
        </div>
        <div className="m4-bar"><i className={phase} /></div>
        <div className="m4-send-wrap">
          <button type="button" className={`m4-send${sent ? " done" : ""}${press ? " press" : ""}${phase === "draft" && !press ? " nudge" : ""}`} onClick={send} disabled={phase !== "draft"}>
            {phase === "draft" ? <><Icon name="send" size={14} />Send to {c.count} guests</> : phase === "sending" ? "Sending…" : <><Icon name="check" size={14} />Sent to {c.count} guests</>}
          </button>
          <span className={`m4-tap${press ? " go" : ""}`} aria-hidden="true" />
        </div>
      </div>
      <div className="m4-replies" data-float="0.09">
        <div className="m4-stats">
          <span><b>{sent ? c.count : 0}</b>Delivered</span>
          <span><b>{sent ? Math.min(c.count, Math.round(c.count * 0.48) + shown * Math.max(1, Math.round(c.count / 12))) : 0}</b>Read</span>
          <span><b>{shown}</b>Replies</span>
          <span className="hl"><b>{shown >= 3 ? 1 : 0}</b>Booked direct</span>
        </div>
        <div className="m4-thread">
          {!sent ? <p className="m4-wait">{phase === "draft" ? "Replies from your guests appear here." : "Delivering on WhatsApp…"}</p> : null}
          {REPLIES.slice(0, shown).map(([name, ...text], i) => (
            <div className="m4-reply" key={i}><span className="m4-av"><Icon name="users" size={15} /></span><div><Ln w={name} tone="dk" /><Ln w={text} /></div></div>
          ))}
        </div>
        </div>
    </div>
  );
}

/* ---------------- Product sections: on the home page and at the top of each product page ---------------- */

type SectionProps = { reduced: boolean; kicker?: ReactNode };

export function CheckinSection({ reduced, kicker }: SectionProps) {
  return (
    <section className="mh-split m3-story m4-checkin" id="checkin">
      <div data-rv>
        {kicker ?? <p className="mh-kicker">Web check-in · The moments before the welcome</p>}
        <h2>They’ve travelled enough. <em>Don’t make check-in another task.</em></h2>
        <p className="m4-sub">After a long journey, guests want to put their bags down, not fill out forms. And you shouldn’t have to be available at night to collect IDs. Mehmaaan moves check-in to their phone, before arrival.</p>
      </div>
      <div className="m4-ci-wrap" data-rv>
        <DeskScene />
        <CheckinMock reduced={reduced} />
      </div>
      <div className="m3-facts m4-impact m4-ci-facts" data-rv>
        <span><b><Count to={500} suffix="+" reduced={reduced} /></b>operational hours eliminated annually</span>
        <span><b><Count to={100} suffix="%" reduced={reduced} /></b>compliant guest records</span>
        <span><b><Count to={0} suffix="%" reduced={reduced} /></b>data leaks</span>
        <span><b><Count to={21} prefix="+" suffix="%" reduced={reduced} /></b>increase in NPS</span>
      </div>
    </section>
  );
}

export function ExtrasSection({ reduced, kicker }: SectionProps) {
  return (
    <section className="m3-studio-sec m4-portal" id="portal">
      <div className="mv-wrap">
        <PortalShowcase
          head={
            <div className="m4-portal-head">
              {kicker ?? <p className="mh-kicker">Guest portal &amp; extras · Mehmaaan Studio</p>}
              <Curate reduced={reduced} />
              <p className="m4-portal-sub">Answer every question before it’s asked. <em>Sell every extra they’d buy elsewhere.</em></p>
            </div>
          }
        />
        <div className="m3-facts m4-impact m4-impact-3" data-rv>
          <span><b><Count to={74} suffix="%" reduced={reduced} /></b>of guests check in online before they arrive</span>
          <span><b><Count to={23.5} decimals={1} prefix="₹" suffix="K" reduced={reduced} /></b>revenue uplift per month</span>
          <span><b><Count to={18} prefix="+" suffix="%" reduced={reduced} /></b>extra revenue from upgrades, rentals and partner tie-ups</span>
        </div>
      </div>
    </section>
  );
}

export function CrmSection({ reduced, kicker, facts }: SectionProps & { facts?: ReactNode }) {
  return (
    <section className="m4-crm-sec" id="crm">
      <div className="mv-wrap">
        <div className="m3-head m3-head-split" data-rv>
          <div>
            {kicker ?? <p className="mh-kicker">Guest CRM · Long after they leave</p>}
            <h2>Guests leave. <em>Your welcome doesn’t.</em></h2>
          </div>
          <p className="m4-sub">Their numbers used to sit in OTA inboxes. Now every check-in builds a guest profile, and one warm message for any occasion, a festive eve, a monsoon offer or their anniversary, brings them back, booked direct with you.</p>
        </div>
        <CampaignDemo reduced={reduced} />
        {facts}
      </div>
    </section>
  );
}

/* ---------------- Page ---------------- */

export function LandingPage({ startOpen = false }: { startOpen?: boolean }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [write, setWrite] = useState(false);
  const [open, setOpen] = useState(startOpen || params.get("register") === "1");
  const reduced = useReducedMotion();
  useReveal();
  useFloat(reduced);

  useEffect(() => {
    if (params.get("register") === "1") setOpen(true);
  }, [params]);

  function closeModal() {
    setOpen(false);
    if (startOpen || params.get("register") === "1") navigate("/", { replace: true });
  }

  return (
    <div className="mh m3 m4">
      <SiteHeader />

      {/* Hero */}
      <section className="mv-hero m3-hero">
        <div className="mv-hero-copy">
          <p className="mh-kicker m3-fade" style={{ animationDelay: "0.05s" }}>Guest experience platform for homestays, villas and hotels</p>
          <h1 className="m3-fade" style={{ animationDelay: "0.15s" }}>
            Make Hospitality feel personal.
            <span>Before they arrive.</span>
            <span>Long after they leave.</span>
          </h1>
          <div className="mh-actions m3-fade" style={{ animationDelay: "0.42s" }}>
            <button className="mh-btn mv-cta-btn" type="button" onClick={() => navigate("/demo")}>Book a demo <NudgeArrow /></button>
            <button className="mh-btn ghost" type="button" onClick={() => navigate(VIDEOS_PATH)}>See how it works</button>
          </div>
        </div>
        <HeroPhone reduced={reduced} />
      </section>

      <div className="mv-toran m4-toran-sand" aria-hidden="true" />

      <CheckinSection reduced={reduced} />
      <ExtrasSection reduced={reduced} />
      <CrmSection reduced={reduced} />

      <section className="m4-trust" id="trust">
        <div className="mv-jaali mv-trust-jaali" aria-hidden="true" />
        <div className="mv-wrap m4-trust-in">
          <div className="m4-trust-copy" data-rv>
            <p className="mh-kicker">Trust is part of hospitality</p>
            <h2>Your guests’ data. <em>Only yours.</em></h2>
            <p className="m4-trust-lead">Good hosting is personal. Your guest information should be treated that way, too.</p>
            <p className="m4-promise">Mehmaaan · Our promise</p>
          </div>
          <div className="m4-door" aria-hidden="true" data-float="0.08">
            <svg viewBox="0 0 360 420" fill="none">
              <path d="M0 420V180A180 180 0 0 1 360 180V420" stroke="#F8F5EF" strokeOpacity="0.22" />
              <path d="M24 420V180A156 156 0 0 1 336 180V420" stroke="#F8F5EF" strokeOpacity="0.4" />
              <path d="M48 420V180A132 132 0 0 1 312 180V420Z" fill="#2B4A3F" stroke="#F8F5EF" strokeOpacity="0.8" />
              <g className="m4-key"><circle cx="180" cy="262" r="16" fill="#E2B9A3" /><path d="M174 272H186L192 314H168Z" fill="#E2B9A3" /></g>
            </svg>
            <i />
          </div>
        </div>
      </section>

      <section className="mv-cta">
        <p className="mh-kicker">Speak to an expert</p>
        <div className="m4-cta-title">
          <img className="m4-orn" data-float="0.1" src={asset("/landing/usp-left.svg")} alt="" />
          <h2>Welcome them once. <em>Welcome them back.</em></h2>
          <img className="m4-orn r" data-float="-0.1" src={asset("/landing/usp-left.svg")} alt="" />
        </div>
        <p className="mv-cta-sub">Web check-in, guest portal, extras and guest CRM on one plan.</p>
        <div className="mh-actions">
          <button className="mh-btn mv-cta-btn" type="button" onClick={() => navigate("/demo")}>Book a demo <NudgeArrow /></button>
          <button className="mh-btn ghost" type="button" onClick={() => setWrite(true)}>Write to us</button>
        </div>
      </section>

      <div className="mv-toran" aria-hidden="true" />
      <SiteFooter />
      {open ? <EarlyAccessModal onClose={closeModal} /> : null}
      {write ? <EarlyAccessModal variant="founders" onClose={() => setWrite(false)} /> : null}
    </div>
  );
}
