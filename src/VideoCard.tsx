import { useEffect, useState } from "react";
import { asset } from "./lib";
import { track } from "./consent";
import type { Product } from "./products";
import "./products.css";

const PLAY_EVENT = "mh:video-play";

/** 16:9 film card. A click plays the film in place: the YouTube player if `youtubeId` is set in products.ts, our own file if not. */
export function VideoCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const { slug, name, kind } = product;
  const { youtubeId, file, thumb } = product.video;

  // Only one film plays at a time: starting one returns the others to their still.
  useEffect(() => {
    const onPlay = (e: Event) => { if ((e as CustomEvent<string>).detail !== slug) setPlaying(false); };
    window.addEventListener(PLAY_EVENT, onPlay);
    return () => window.removeEventListener(PLAY_EVENT, onPlay);
  }, [slug]);

  const play = () => {
    track("video_play", { product: slug });
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: slug }));
    setPlaying(true);
  };

  if (playing) {
    return (
      <div className="vd-card">
        {youtubeId
          ? <iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0`} title={`${name} video`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          : <video src={asset(file)} poster={asset(thumb)} aria-label={`${name} video`} controls autoPlay playsInline />}
      </div>
    );
  }
  return (
    <button type="button" className="vd-card" aria-label={`Play the ${name} video`} onClick={play}>
      <img src={asset(thumb)} alt={`${name}: ${kind}`} width={1280} height={720} loading={eager ? undefined : "lazy"} />
      <span className="vd-badge">
        <i><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M5 2.8v12.4L15.5 9Z" fill="currentColor" /></svg></i>
        Watch video
      </span>
    </button>
  );
}
