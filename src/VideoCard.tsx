import { useState } from "react";
import { asset } from "./lib";
import { track } from "./consent";
import type { Product } from "./products";
import "./products.css";

/** 16:9 thumbnail. Plays the YouTube video in place once `video.youtubeId` is set in products.ts. */
export function VideoCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const { youtubeId, thumb } = product.video;
  const img = <img src={asset(thumb)} alt={`${product.name}: ${product.kind}`} width={1280} height={720} loading={eager ? undefined : "lazy"} />;
  const badge = (text: string) => (
    <span className="vd-badge">
      <i><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M5 2.8v12.4L15.5 9Z" fill="currentColor" /></svg></i>
      {text}
    </span>
  );

  if (!youtubeId) return <div className="vd-card soon">{img}{badge("Video coming soon")}</div>;
  if (playing) {
    return (
      <div className="vd-card">
        <iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`} title={`${product.name} video`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      </div>
    );
  }
  return (
    <button type="button" className="vd-card" aria-label={`Play the ${product.name} video`} onClick={() => { track("video_play", { product: product.slug }); setPlaying(true); }}>
      {img}{badge("Watch video")}
    </button>
  );
}
