"use client";

import { useState } from "react";
import { Check, MessageCircle, Share2 } from "lucide-react";
import { normalizePhone, rupiah, whatsappUrl, type Product } from "@/lib/product";

export function ShareProduct({ title }: { title: string }) {
  const [message, setMessage] = useState("");
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setMessage("Link berhasil disalin"); }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) setMessage("Salin alamat halaman dari browser untuk membagikan.");
    }
  }
  return <div className="share-wrapper"><button className="share-button" onClick={share}><Share2 size={16} />Bagikan</button>{message && <span className="share-feedback" role="status"><Check size={14} />{message}</span>}</div>;
}

export function ProductContact({ product }: { product: Product }) {
  const phone = normalizePhone(product.whatsapp);
  return <div className="product-contact">
    <div className="mobile-contact-price"><small>Harga produk</small><strong>{rupiah(product.price)}</strong></div>
    {phone ? <a className="button button-whatsapp" href={`https://wa.me/${phone}?text=${encodeURIComponent(`Halo, saya tertarik dengan produk ${product.title} di katalog Dekranasda.`)}`} target="_blank" rel="noopener noreferrer" onClick={(event) => { event.currentTarget.href = whatsappUrl(product, window.location.origin)!; }}><MessageCircle size={21} /><span>Hubungi UMKM<span className="cta-via"> via WhatsApp</span></span></a> : <p className="contact-unavailable">Kontak penjual belum tersedia.</p>}
    <p className="contact-hint">Tanya ketersediaan dan pemesanan langsung ke penjual.</p>
  </div>;
}
