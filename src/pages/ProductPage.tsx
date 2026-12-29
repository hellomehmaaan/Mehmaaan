import { useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { PRODUCTS, VIDEOS_PATH } from "../products";
import { tourPath } from "../tour/paths";
import { SiteHeader } from "../SiteHeader";
import { VideoCard } from "../VideoCard";
import { SiteFooter } from "../SiteFooter";
import { EarlyAccessModal } from "./EarlyAccessModal";
import "../landing.css";
import "../landing-v2.css";
import "../landing-v3.css";
import "../landing-v4.css";
import "../demo.css";
import "../products.css";

/** Lead form page for one product, with its video below */
export function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const product = PRODUCTS.find((p) => p.slug === slug);
  useEffect(() => {
    if (product) document.title = product.seo.title;
  }, [product]);
  if (!product) return <Navigate to="/" replace />;

  return (
    <div className="mh m3 m4 dm pp" key={product.slug}>
      <SiteHeader cta={false} />
      <main>
        <section className="dm-hero" id="book">
          <div className="dm-hero-copy">
            <p className="mh-kicker">{product.name}</p>
            <h1>{product.head} <em>{product.headEm}</em></h1>
            <p className="dm-lead">{product.sub}</p>
          </div>
          <div className="dm-form">
            <EarlyAccessModal inline plain title={product.formTitle} product={product} onClose={() => navigate("/")} />
          </div>
          <div className="pp-stats">
            <div className="dm-impact-grid">
              {product.stats.map((s) => (
                <div key={s.n} className="dm-stat"><b>{s.n}</b><span>{s.t}</span><p>{s.d}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section className="pp-video" id="video">
          <div className="pp-video-head">
            <h2>Watch it work</h2>
            <Link className="pp-all" to={VIDEOS_PATH}>See all videos</Link>
          </div>
          <VideoCard product={product} />
          <Link className="pp-try" to={tourPath(product.slug)}>
            <b>Now try it yourself</b>
            <span>Play the host and the guest on sample data. No sign-up.</span>
            <i className="mh-btn">Start the tour</i>
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
