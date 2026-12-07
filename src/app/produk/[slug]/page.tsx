import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LayoutGrid, MapPin, Store, Slash } from "lucide-react";
import { CatalogBack } from "@/components/catalog-back";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProductGallery } from "@/components/product-gallery";
import { ProductContact, ShareProduct } from "@/components/product-actions";
import { ProductCard } from "@/components/product-card";
import { getProducts } from "@/lib/repository";
import { rupiah } from "@/lib/product";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getProducts()).find((p) => p.slug === slug);
  return { title: product?.title || "Produk tidak ditemukan", description: product ? `${product.title} oleh ${product.brand}. ${product.description.slice(0, 130)}` : undefined };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  const related = products.filter((p) => p.id !== product.id).sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category)).slice(0, 5);
  return <><Header /><main id="main" className="detail-page container">
    <div className="detail-topline"><CatalogBack /><ShareProduct title={product.title} /></div>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Katalog</Link><Slash size={12} /><Link href={`/?category=${product.category}#koleksi`}>{product.category}</Link><Slash size={12} /><span>{product.title}</span></nav>
    <div className="product-detail-layout"><ProductGallery images={product.images} title={product.title} /><div className="product-information">
      <span className="detail-category">{product.category}</span><p className="detail-brand">{product.brand}</p><h1>{product.title}</h1><p className="detail-price">{rupiah(product.price)}</p>
      <div className="product-description"><h2>Tentang karya ini</h2><p>{product.description}</p></div>
      <div className="maker-card"><div className="maker-icon"><Store size={22} /></div><div><small>Dibuat oleh</small><h2>{product.brand}</h2>{product.location && <p><MapPin size={13} />{product.location}</p>}</div><Link href={`/?brand=${encodeURIComponent(product.brand)}#koleksi`} className="icon-button" aria-label={`Lihat koleksi ${product.brand}`}><LayoutGrid size={20} /></Link></div>
      <ProductContact product={product} />
      <p className="purchase-note">Katalog ini menghubungkan kamu dengan UMKM. Harga akhir, pembayaran, dan pengiriman disepakati langsung dengan penjual.</p>
    </div></div>
    <section className="related-section"><div className="related-heading"><h2>Masih ingin <em>menjelajah?</em></h2><Link className="text-button" href="/#koleksi">Semua koleksi <LayoutGrid size={16} /></Link></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>
  </main><Footer /></>;
}
