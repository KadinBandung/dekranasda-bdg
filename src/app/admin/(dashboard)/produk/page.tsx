import Link from "next/link";
import { Plus } from "lucide-react";
import { getProducts } from "@/lib/repository";
import { AdminProducts } from "@/components/admin-products";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const products = await getProducts(true);
  const { category } = await searchParams;

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p>Kelola koleksi</p>
          <h1>Daftar produk.</h1>
          <span>Cari, saring per kategori, atau tambahkan karya baru ke katalog.</span>
        </div>
        <Link className="button button-primary" href="/admin/produk/baru"><Plus size={18} />Tambah produk</Link>
      </div>

      <AdminProducts products={products} initialCategory={category || ""} />
    </>
  );
}
