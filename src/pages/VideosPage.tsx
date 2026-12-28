import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PRODUCTS, productPath } from "../products";
import { SiteHeader } from "../SiteHeader";
import { VideoCard } from "../VideoCard";
import { SiteFooter } from "../SiteFooter";
import "../landing.css";
import "../landing-v2.css";
import "../products.css";

export function VideosPage() {
  useEffect(() => {
    document.title = "How Mehmaaan works: product videos | Mehmaaan";
  }, []);
  return (
    <div className="mh">
      <SiteHeader />
      <main className="vp-main">
        <h1>See how <em>it works.</em></h1>
        <p className="vp-lead">Three short videos, one for each part of the stay: before guests arrive, while they’re with you, and after they leave.</p>
        <div className="vp-list">
          {PRODUCTS.map((p, i) => (
            <section className="vp-row" key={p.slug} id={p.slug} aria-labelledby={`${p.slug}-title`}>
              <VideoCard product={p} eager={i === 0} />
              <div>
                <p className="vp-kind">{p.name}</p>
                <h2 id={`${p.slug}-title`}>{p.head} <em>{p.headEm}</em></h2>
                <Link className="mh-btn" to={productPath(p)} aria-label={`Book a demo of ${p.name}`}>Book a demo</Link>
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
