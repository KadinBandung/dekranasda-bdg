"use client";

import { useEffect, useLayoutEffect, useRef, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Download, Smartphone, Store, Search, X, Shirt, Gem, Cookie, LayoutGrid, Plus } from "lucide-react";
import { categories, filterProducts, type Product } from "@/lib/product";
import { ProductCard } from "./product-card";
import { Ornament } from "./ornament";

const categoryIcons = [LayoutGrid, Shirt, Gem, Cookie];

export function Catalog({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const limit = Math.min(120, Math.max(10, Number(params.get("limit")) || 10));
  const [pending, startTransition] = useTransition();
  const tabsRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const query = { q: params.get("q") || "", category: params.get("category") || "Semua", brand: params.get("brand") || "", price: params.get("price") || "", sort: params.get("sort") || "latest" };
  const isSearching = Boolean(query.q.trim());
  const visible = filterProducts(products, query);
  const activeFilters = Number(Boolean(query.brand)) + Number(Boolean(query.price));

  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) return;
    let mounted = true;
    const measure = () => {
      const active = tabs.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (!active) { delete tabs.dataset.measured; delete tabs.dataset.indicatorReady; return; }
      const inset = parseFloat(getComputedStyle(tabs).getPropertyValue("--tab-line-inset"));
      tabs.style.setProperty("--category-x", `${active.offsetLeft + inset}px`);
      tabs.style.setProperty("--category-y", `${active.offsetTop + active.offsetHeight - 1}px`);
      tabs.style.setProperty("--category-width", `${Math.max(0, active.offsetWidth - inset * 2)}px`);
      if (!tabs.dataset.measured) {
        tabs.dataset.measured = "true";
        tabs.querySelector(".category-indicator")?.getBoundingClientRect();
        tabs.dataset.indicatorReady = "true";
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(tabs);
    tabs.querySelectorAll("button").forEach((button) => observer.observe(button));
    void document.fonts.ready.then(() => { if (mounted) measure(); });
    return () => { mounted = false; observer.disconnect(); };
  }, [query.category]);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("dekra:restore");
      sessionStorage.removeItem("dekra:restore");
      if (saved && Number.isFinite(Number(saved))) requestAnimationFrame(() => window.scrollTo({ top: Number(saved), behavior: "instant" }));
    } catch { /* Browsing still works without session storage. */ }
  }, []);

  function update(values: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    if (!("limit" in values)) next.delete("limit");
    Object.entries(values).forEach(([key, value]) => value && value !== "Semua" && value !== "latest" ? next.set(key, value) : next.delete(key));
    startTransition(() => window.history.replaceState(null, "", `${window.location.pathname}${next.size ? `?${next}` : ""}${window.location.hash}`));
  }

  function reset() { update({ q: "", category: "", brand: "", price: "", sort: "" }); }

  function onHeroPointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    heroRef.current.style.setProperty("--mx", x.toFixed(3));
    heroRef.current.style.setProperty("--my", y.toFixed(3));
  }

  function onHeroPointerLeave() {
    if (!heroRef.current) return;
    heroRef.current.style.setProperty("--mx", "0");
    heroRef.current.style.setProperty("--my", "0");
  }

  return <>
    {!isSearching && <section ref={heroRef} className="hero-stage-band" aria-labelledby="hero-title" onPointerMove={onHeroPointerMove} onPointerLeave={onHeroPointerLeave}>
      <div className="hero container">
        <div className="hero-editorial-top">
          <div className="hero-headline-col">
            <span className="hero-intro"><span />Karya pilihan dari Kota Bandung</span>
            <h1 id="hero-title">
              <span className="hero-line-1">Karya lokal,</span>
              <span className="hero-line-2"><em>cerita istimewa.</em></span>
            </h1>
          </div>
          <div className="hero-brief-col">
            <p className="hero-subtitle">Temukan yang kamu suka, dari tangan kreatif para perajin dan UMKM Bandung.</p>
          </div>
        </div>

        <div className="hero-stage">
          <a href="#koleksi" className="stage-petal">
            <Ornament className="stage-ornament" />
            <p className="stage-quote">Dipilih dengan rasa.<br /><em>Dibuat dengan sepenuh hati.</em></p>
            <span className="stage-discover">Kenali karya Bandung <Gem size={15} /></span>
          </a>

          <div className="stage-sculpture">
            <span className="lookbook-orbit-ring" aria-hidden="true" />
            <span className="lookbook-signature">Dari Bandung, dengan cinta.</span>

            <a className="sculpture-arch" href="#koleksi" aria-label="Jelajahi koleksi Dekranasda Kota Bandung">
              <Ornament className="arch-ornament" />
              <span className="arch-kicker">Dekranasda</span>
              <span className="arch-title">
                <span>Bandung</span>
                <em>Kreatif.</em>
              </span>
              <span className="arch-meta">Fashion · Kriya · Kuliner</span>
            </a>

            <div className="sculpture-counter" aria-hidden="true">
              <span className="counter-monogram">D.</span>
              <span className="sculpture-city">Kota Bandung</span>
            </div>

            <div className="sculpture-crest" aria-hidden="true">
              <img src="/brand/logo.webp" alt="" width="64" height="64" />
            </div>
          </div>

        </div>
      </div>

      <div className="craft-strip"><div className="container"><span>Kreasi lokal, karakter personal</span><span className="strip-rule" aria-hidden="true" /><span>Langsung terhubung dengan UMKM</span></div></div>
    </section>}

    <section className={`container catalog-section ${isSearching ? "is-searching" : ""}`} id="koleksi" aria-labelledby="catalog-title" onClickCapture={(event) => {
      const link = (event.target as Element).closest('a[href^="/produk/"]');
      if (link) {
        try { sessionStorage.setItem("dekra:catalog", JSON.stringify({ url: window.location.pathname + window.location.search, y: window.scrollY })); }
        catch { /* Storage may be disabled in private browsers. */ }
      }
    }}>
      <div className="catalog-heading"><div><p className="section-kicker">Ada yang cocok untukmu</p><h2 id="catalog-title">Jelajahi <em>koleksi.</em></h2></div><p>Untuk dipakai, dinikmati,<br />atau dibagikan sebagai hadiah.</p></div>
      <div className="catalog-toolbar">
        <div ref={tabsRef} className="category-tabs" aria-label="Kategori produk">{["Semua", ...categories].map((category, index) => { const Icon = categoryIcons[index]; return <button type="button" key={category} className={`category-tab ${query.category === category ? "active" : ""}`} aria-pressed={query.category === category} onClick={() => update({ category })}><span className={`category-mark category-mark-${index}`} aria-hidden="true"><Icon size={16} /></span>{category}</button>; })}<span className="category-indicator" aria-hidden="true" /></div>
        <div className="catalog-controls">
          <label className="sort-label" htmlFor="catalog-sort">Urutkan</label>
          <select id="catalog-sort" className="sort-select" aria-label="Urutkan produk" value={query.sort} onChange={(e) => update({ sort: e.target.value })}><option value="latest">Terbaru</option><option value="price-asc">Harga terendah</option><option value="price-desc">Harga tertinggi</option></select>
        </div>
      </div>
      <div className="catalog-result"><span aria-live="polite">{visible.length} karya{query.q ? ` untuk “${query.q}”` : " untuk dijelajahi"}</span>{(query.q || query.category !== "Semua" || activeFilters > 0) && <button type="button" className="text-button" onClick={reset}>Reset pencarian <X size={14} /></button>}<span className="catalog-result-note">Temukan. Sukai. Hubungi UMKM.</span></div>
      <div key={`${query.q}|${query.category}|${query.brand}|${query.price}|${query.sort}`} className={`product-grid ${pending ? "is-pending" : ""}`} aria-busy={pending}>
        {visible.slice(0, limit).map((product, i) => <ProductCard key={product.id} product={product} eager={i < 5} />)}
      </div>
      {!visible.length && <div className="empty-state"><Search size={34} /><h3>Belum ketemu yang kamu cari?</h3><p>Coba kata kunci lain atau kurangi filter pilihanmu.</p><button className="button button-primary" onClick={reset}>Lihat semua produk</button></div>}
      {visible.length > limit && <div className="load-more"><button className="button button-outline" onClick={() => update({ limit: String(limit + 10) })}>Lihat lebih banyak <Plus size={17} /></button></div>}
    </section>
    <section className="container local-note"><Ornament className="note-ornament" /><div><h2>Pilihan kecilmu,<br /><em>berarti besar untuk mereka.</em></h2><p>Setiap karya punya cerita. Kenali produknya, sapa pembuatnya,<br className="desktop-break" /> dan jadi bagian dari perjalanan UMKM Bandung.</p></div><a href="https://dekranasda.bandung.go.id/store-dekranasda" className="button button-outline" target="_blank" rel="noopener noreferrer">Temui di galeri <Store size={17} /></a></section>
    <section className="container tactlink-card" aria-label="Didukung oleh Tactlink">
      <div className="tactlink-brand">
        <div className="tactlink-logo"><img src="/brand/tactlink.webp" alt="Tactlink" width="44" height="44" /></div>
        <div className="tactlink-copy">
          <div className="tactlink-title"><strong>Tactlink</strong><span>·</span><span>Smart Digital Directory</span></div>
          <p>Situs resmi didukung oleh Tactlink. Unduh aplikasinya untuk kartu nama digital &amp; jejaring bisnis cerdas.</p>
        </div>
      </div>
      <div className="tactlink-actions">
        <a href="https://apps.apple.com/id/app/tactlink/id1469516661" target="_blank" rel="noopener noreferrer" className="tactlink-pill" title="Unduh di App Store"><Smartphone size={14} aria-hidden="true" /><span>App Store</span></a>
        <a href="https://play.google.com/store/apps/details?id=com.tactlink.app" target="_blank" rel="noopener noreferrer" className="tactlink-pill" title="Unduh di Google Play"><Download size={14} aria-hidden="true" /><span>Google Play</span></a>
        <a href="https://www.tactlink.com/id" target="_blank" rel="noopener noreferrer" className="tactlink-pill tactlink-pill-primary"><span>Visit Tactlink</span><ArrowUpRight size={14} aria-hidden="true" /></a>
      </div>
    </section>
  </>;
}
