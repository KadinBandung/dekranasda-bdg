import Link from "next/link";
import { Shirt, Gem, Cookie } from "lucide-react";
import { rupiah, type Product } from "@/lib/product";

export function ProductCard({ product, eager = false, preview = false }: { product: Product; eager?: boolean; preview?: boolean }) {
  const hasSecond = Boolean(product.images[1]);
  const CategoryIcon = { Fashion: Shirt, Kriya: Gem, Kuliner: Cookie }[product.category];
  const content = <>
      <div className={`product-card-photo ${hasSecond ? "has-second-image" : ""}`}>
        {product.images[0] ? <img src={product.images[0]} alt={product.title} width="560" height="560" loading={eager ? "eager" : "lazy"} decoding="async" /> : <span className="photo-placeholder">Foto menyusul</span>}
        {hasSecond && <img className="product-second-photo" src={product.images[1]} alt="" width="560" height="560" loading="lazy" fetchPriority="low" decoding="async" />}
        <span className={`category-tag category-tag-${product.category.toLowerCase()}`} role="img" aria-label={product.category} title={product.category}><CategoryIcon size={15} aria-hidden="true" /></span>
      </div>
      <div className="product-card-copy">
        <p className="product-brand">{product.brand}</p>
        <h3>{product.title}</h3>
        <div className="product-card-bottom">
          <strong>{rupiah(product.price)}</strong>
          <span>{product.location || "Bandung"}</span>
        </div>
      </div>
  </>;
  return <article className="product-card">{preview ? <div className="product-card-link">{content}</div> : <Link href={`/produk/${product.slug}`} className="product-card-link" aria-label={`${product.title}, ${rupiah(product.price)}, oleh ${product.brand}`}>{content}</Link>}</article>;
}
