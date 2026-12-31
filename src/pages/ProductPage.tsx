import { useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { PRODUCTS, VIDEOS_PATH, type Product } from "../products";
import { tourPath } from "../tour/paths";
import { SiteHeader } from "../SiteHeader";
import { VideoCard } from "../VideoCard";
import { SiteFooter } from "../SiteFooter";
import { EarlyAccessModal } from "./EarlyAccessModal";
import { CheckinSection, Count, CrmSection, ExtrasSection, useReducedMotion, useReveal } from "./LandingPage";
import { useFloat } from "../useFloat";
import "../landing.css";
import "../landing-v2.css";
import "../landing-v3.css";
import "../landing-v4.css";
import "../demo.css";
import "../products.css";

/** The product's own section from the home page, with the product name as the page's h1 */
function HomeSection({ product }: { product: Product }) {
  const reduced = useReducedMotion();
  const kicker = <h1 className="mh-kicker">{product.name} · {product.kind}</h1>;
  if (product.slug === "welcome") return <CheckinSection reduced={reduced} kicker={kicker} />;
  if (product.slug === "experience-book") return <ExtrasSection reduced={reduced} kicker={kicker} />;
  return (
    <CrmSection
      reduced={reduced}
      kicker={kicker}
      facts={
        <div className="m3-facts m4-impact pp-crm-facts" data-rv>
          <span><b><Count to={7} suffix="%" reduced={reduced} /></b>guest retention</span>
          <span><b><Count to={400} suffix="%" reduced={reduced} /></b>more Google ratings</span>
        </div>
      }
    />
  );
}

/** One product: its home page section, then its video, then the lead form */
export function ProductPage() {
  const { slug } = useParams();
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) return <Navigate to="/" replace />;
  // Keyed, so the reveal and the demos start again when moving from one product to the next
  return <ProductView key={product.slug} product={product} />;
}

function ProductView({ product }: { product: Product }) {
  const navigate = useNavigate();
  useReveal();
  useFloat(useReducedMotion());
  useEffect(() => {
    document.title = product.seo.title;
  }, [product]);

  return (
    <div className="mh m3 m4 dm pp">
      <SiteHeader cta="#book" />
      <main>
        <HomeSection product={product} />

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

        <section className="dm-hero pp-book" id="book">
          <h2>{product.head} <em>{product.headEm}</em></h2>
          <div className="dm-form">
            <EarlyAccessModal inline plain title={product.formTitle} product={product} onClose={() => navigate("/")} />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
