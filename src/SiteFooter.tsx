import { Link } from "react-router-dom";
import { GUIDE_GROUPS } from "./guides";
import { openCookieSettings } from "./consent";
import "./site-footer.css";
import { PRODUCTS, VIDEOS_PATH, productPath } from "./products";
import { TOURS_PATH } from "./tour/paths";

const SITE = "https://mehmaaan.in";

/** Shared footer for the public pages. Guides are grouped by topic; each topic opens to show its guides. */
export function SiteFooter() {
  return (
    <footer className="mh-footer sf">
      <div className="sf-grid">
        <div className="sf-brand">
          <span className="mh-brand"><span className="mh-mark">म</span><span>mehmaaan</span></span>
          <p>Reimagine Mehmaaan Nawaazi. Thoughtful technology for a more personal guest experience, from check-in to the next stay.</p>
        </div>
        <nav aria-label="Products">
          <h3>Products</h3>
          {PRODUCTS.map((p) => <Link key={p.slug} to={productPath(p)}>{p.name}</Link>)}
          <Link to={VIDEOS_PATH}>How it works</Link>
          <Link to={TOURS_PATH}>Try it yourself</Link>
        </nav>
        <nav className="sf-guides" aria-label="Guides">
          <h3>Guides</h3>
          {GUIDE_GROUPS.map((group) => (
            <details key={group.title} name="footer-guides">
              <summary>{group.title}</summary>
              <div>{group.guides.map((g) => <a key={g.slug} href={`${SITE}/blog/${g.slug}`}>{g.label}</a>)}</div>
            </details>
          ))}
          <a href={`${SITE}/blog`}>All guides</a>
        </nav>
        <nav aria-label="Mehmaaan">
          <h3>Mehmaaan</h3>
          <a href={`${SITE}/about`}>About</a>
          <Link to="/faq">FAQ</Link>
          <Link to="/your-data">Your data</Link>
          <Link to="/demo">Book a demo</Link>
          <a href="mailto:hello.mehmaaan@gmail.com">Email us</a>
        </nav>
      </div>
      <div className="mh-copy">
        <span>© 2026 Mehmaaan. Thoughtfully made for hospitality.</span>
        <button type="button" onClick={openCookieSettings}>Cookie settings</button>
      </div>
    </footer>
  );
}
