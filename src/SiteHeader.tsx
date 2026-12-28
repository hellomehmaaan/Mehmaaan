import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { PRODUCTS, VIDEOS_PATH, productPath } from "./products";
import { useStore } from "./store";
import "./site-header.css";

export function Brand() {
  return (
    <span className="mh-brand">
      <span className="mh-mark">म</span>
      <span>mehmaaan</span>
    </span>
  );
}

const ICONS: Record<string, ReactNode> = {
  welcome: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l2 2M15 8l2 2" /></>,
  "experience-book": <><path d="M4 5c3-1 5.5-1 8 1 2.5-2 5-2 8-1v14c-3-1-5.5-1-8 1-2.5-2-5-2-8-1Z" /><path d="M12 6v14" /></>,
  crm: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
};

function ProductLinks() {
  return PRODUCTS.map((p) => (
    <NavLink key={p.slug} to={productPath(p)} className="sh-item">
      <span className="sh-ic">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[p.slug]}</svg>
      </span>
      <span>
        <small>{p.kind}</small>
        <b>{p.name}</b>
      </span>
    </NavLink>
  ));
}

/** Header for the public pages. `cta={false}` hides "Book a demo" on pages that already show the form. */
export function SiteHeader({ cta = true }: { cta?: boolean }) {
  const { loggedIn } = useStore();
  const { pathname } = useLocation();
  const id = useId();
  const [products, setProducts] = useState(false);
  const [menu, setMenu] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef(0);
  const pointer = useRef("");

  useEffect(() => {
    setProducts(false);
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    if (!products && !menu) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      (menu ? burgerRef : triggerRef).current?.focus();
      setProducts(false);
      setMenu(false);
    }
    function onDown(event: PointerEvent) {
      if (headerRef.current?.contains(event.target as Node)) return;
      setProducts(false);
      setMenu(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [products, menu]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  function hover(open: boolean) {
    window.clearTimeout(closeTimer.current);
    if (open) setProducts(true);
    else closeTimer.current = window.setTimeout(() => setProducts(false), 160);
  }

  // The products page link of the current page also closes the menu when clicked again
  const closeAll = () => { setProducts(false); setMenu(false); };

  return (
    <header className="mh-header sh" ref={headerRef}>
      <nav className="mh-nav sh-nav" aria-label="Main">
        <Link to="/" aria-label="mehmaaan home"><Brand /></Link>

        <div className="sh-links">
          <div
            className="sh-drop"
            onPointerEnter={(e) => { if (e.pointerType === "mouse") hover(true); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") hover(false); }}
            onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setProducts(false); }}
          >
            <button
              ref={triggerRef}
              type="button"
              className={`sh-link${pathname.startsWith("/products") ? " active" : ""}`}
              aria-expanded={products}
              aria-controls={`${id}-products`}
              onPointerDown={(e) => { pointer.current = e.pointerType; }}
              onClick={(e) => {
                // A mouse already opened it by hovering; keyboard and touch toggle it
                if (e.detail > 0 && pointer.current === "mouse") setProducts(true);
                else setProducts((v) => !v);
              }}
            >
              Products
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div id={`${id}-products`} className={`sh-panel${products ? " open" : ""}`} onClick={closeAll}>
              <div><ProductLinks /></div>
            </div>
          </div>
          <NavLink to={VIDEOS_PATH} className="sh-link">How it works</NavLink>
        </div>

        <div className="sh-end">
          {loggedIn ? <Link to="/app/bookings" className="sh-link sh-hosts">For hosts</Link> : null}
          {cta ? (
            <Link className="mh-btn mh-btn-head" to="/demo">
              Book a demo
              <svg className="mh-arrow" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3.5 10.5L10.5 3.5M10.5 3.5H5M10.5 3.5V9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          ) : null}
          <button ref={burgerRef} type="button" className="sh-burger" aria-expanded={menu} aria-controls={`${id}-menu`} aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu((v) => !v)}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              {menu ? <path d="m5 5 12 12M17 5 5 17" /> : <path d="M3 7.5h16M3 14.5h16" />}
            </svg>
          </button>
        </div>
      </nav>

      <div id={`${id}-menu`} className={`sh-menu${menu ? " open" : ""}`} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closeAll(); }}>
        <p>Products</p>
        <ProductLinks />
        <NavLink to={VIDEOS_PATH} className="sh-menu-link">How it works</NavLink>
        {loggedIn ? <Link to="/app/bookings" className="sh-menu-link">For hosts</Link> : null}
      </div>
    </header>
  );
}
