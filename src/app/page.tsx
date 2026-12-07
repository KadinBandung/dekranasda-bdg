import { Suspense } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Catalog } from "@/components/catalog";
import { getProducts } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getProducts();
  return <><Header /><main id="main"><Suspense fallback={<div className="container loading-state">Menyiapkan koleksi…</div>}><Catalog products={products} /></Suspense></main><Footer /></>;
}
