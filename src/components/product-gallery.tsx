"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  function go(index: number) {
    if (!rail.current) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    rail.current.scrollTo({ left: index * rail.current.clientWidth, behavior });
  }
  return <div className="product-gallery">
    <div className="gallery-main">
      <div className="gallery-rail" ref={rail} onScroll={(event) => { const el = event.currentTarget; setActive(Math.round(el.scrollLeft / el.clientWidth)); }} aria-label={`Foto ${title}`}>
        {images.length ? images.map((image, index) => <img key={`${image}-${index}`} src={image} alt={`${title}, foto ${index + 1}`} width="900" height="1100" loading={index ? "lazy" : "eager"} />) : <div className="gallery-empty"><ImageIcon size={38} /><span>Foto produk belum tersedia</span></div>}
      </div>
      {images.length > 1 && <><button className="gallery-arrow gallery-prev icon-button" aria-label="Foto sebelumnya" onClick={() => go(Math.max(0, active - 1))} disabled={!active}><ChevronLeft /></button><button className="gallery-arrow gallery-next icon-button" aria-label="Foto berikutnya" onClick={() => go(Math.min(images.length - 1, active + 1))} disabled={active === images.length - 1}><ChevronRight /></button><span className="gallery-counter">{active + 1} / {images.length}</span></>}
    </div>
    {images.length > 1 && <div className="gallery-thumbnails" aria-label="Pilih foto">{images.map((image, i) => <button key={`${image}-${i}`} className={active === i ? "active" : ""} onClick={() => go(i)} aria-label={`Lihat foto ${i + 1}`} aria-pressed={active === i}><img src={image} alt="" width="80" height="80" /></button>)}</div>}
  </div>;
}
