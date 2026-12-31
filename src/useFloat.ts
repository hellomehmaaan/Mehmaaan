import { useEffect } from "react";

/**
 * Gentle float on scroll. Elements with data-float="0.08" drift a little faster than the page
 * (a negative number: a little slower) and glide to a stop when scrolling ends.
 * data-float-wide keeps an element still up to 960px, where the block cards become a swipe strip.
 * Each one sits exactly at its designed spot when it is in the middle of the screen, or at the
 * top of the page for the first screen. Uses the CSS `translate` property, so it never clashes
 * with rotations and reveals, which use `transform`.
 */
const MAX = 70; // px, the furthest anything drifts

export function useFloat(off: boolean) {
  useEffect(() => {
    if (off) return;
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-float]"))
      .map((el) => ({ el, speed: Number(el.dataset.float) || 0, wide: "floatWide" in el.dataset, rest: 0, y: 0 }));
    if (!items.length) return;
    let raf = 0;
    let k = 1;

    const measure = () => {
      const vh = window.innerHeight;
      const end = Math.max(0, document.documentElement.scrollHeight - vh);
      k = window.innerWidth <= 860 ? 0.6 : 1; // calmer on phones
      for (const it of items) {
        const r = it.el.getBoundingClientRect();
        const mid = r.top - it.y + window.scrollY + r.height / 2;
        it.rest = Math.min(end, Math.max(0, mid - vh / 2));
      }
      wake();
    };
    const tick = () => {
      let moving = false;
      for (const it of items) {
        const to = Math.max(-MAX, Math.min(MAX, (it.rest - window.scrollY) * (it.wide && window.innerWidth <= 960 ? 0 : it.speed * k)));
        const gap = to - it.y;
        if (Math.abs(gap) < 0.1) continue;
        it.y += gap * 0.12;
        it.el.style.translate = `0 ${it.y.toFixed(2)}px`;
        moving = true;
      }
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

    measure();
    window.addEventListener("scroll", wake, { passive: true });
    const ro = new ResizeObserver(measure); // page height changes: fonts, photos, rotation
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", wake);
      ro.disconnect();
      cancelAnimationFrame(raf);
      items.forEach((it) => { it.el.style.translate = ""; });
    };
  }, [off]);
}
