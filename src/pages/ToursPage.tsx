import { useEffect } from "react";
import { Link } from "react-router-dom";
import { asset } from "../lib";
import { SiteHeader } from "../SiteHeader";
import { SiteFooter } from "../SiteFooter";
import { tourPath } from "../tour/paths";
import { TOURS } from "../tour/steps";
import "../landing.css";
import "../landing-v2.css";
import "../tour/tour.css";

export function ToursPage() {
  useEffect(() => {
    document.title = "Interactive Product Tours: Try Mehmaaan Yourself";
  }, []);
  return (
    <div className="mh">
      <SiteHeader />
      <main className="tl-main">
        <h1>Try it <em>yourself.</em></h1>
        <p className="tl-lead">Click through Mehmaaan as the host, then pick up the guest’s phone and see the other side.</p>
        <div className="tl-list">
          {TOURS.map((t) => (
            <Link key={t.slug} to={tourPath(t.slug)} className="tl-card">
              <img src={asset(`/tour-app/${t.slug}.jpg`)} alt="" width={960} height={600} />
              <div>
                <h2>{t.title}</h2>
                <p>{t.line}</p>
                <ul>{t.points.map((p) => <li key={p}>{p}</li>)}</ul>
                <span className="tl-go"><span>Start the tour</span><small>{t.steps.length} quick steps</small></span>
              </div>
            </Link>
          ))}
        </div>
        <p className="tl-note">No sign-up. The tours use sample guests, and nothing you do is sent or saved.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
