import { useEffect } from "react";
import { PRODUCTS } from "../products";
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
        <div className="vp-list">
          {PRODUCTS.map((p, i) => (
            <section className="vp-row" key={p.slug} id={p.slug} aria-labelledby={`${p.slug}-title`}>
              <VideoCard product={p} eager={i === 0} />
              <div>
                <p className="vp-kind">{p.name}</p>
                <h2 id={`${p.slug}-title`}>{p.head} <em>{p.headEm}</em></h2>
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
