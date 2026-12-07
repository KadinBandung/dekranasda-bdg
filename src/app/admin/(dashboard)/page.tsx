import Link from "next/link";
import { Archive, ArrowUpRight, Cookie, FilePenLine, Gem, Package, Shirt, Store } from "lucide-react";
import { getProducts } from "@/lib/repository";
import { categories } from "@/lib/product";

const categoryMeta = {
  Fashion: { icon: Shirt, tone: "rose", desc: "Busana, wastra, dan aksesori gaya" },
  Kriya: { icon: Gem, tone: "gold", desc: "Kerajinan kayu, kulit, dan dekorasi" },
  Kuliner: { icon: Cookie, tone: "green", desc: "Sajian khas dan buah tangan Bandung" },
} as const;

export default async function OverviewPage() {
  const products = await getProducts(true);
  const counts = [
    { label: "Total produk", value: products.length, icon: Package, tone: "rose" },
    { label: "Sedang tayang", value: products.filter((p) => p.status === "published").length, icon: Store, tone: "green" },
    { label: "Draft produk", value: products.filter((p) => p.status === "draft").length, icon: FilePenLine, tone: "gold" },
    { label: "Diarsipkan", value: products.filter((p) => p.status === "archived").length, icon: Archive, tone: "gray" },
  ];

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p>Ruang pengelola</p>
          <h1>Overview katalog.</h1>
          <span>Ringkasan koleksi dan sebaran karya UMKM Kota Bandung.</span>
        </div>
      </div>

      <div className="admin-stats">
        {counts.map(({ label, value, icon: Icon, tone }) => (
          <div className="stat-item" key={label}>
            <div><span>{label}</span><strong>{value}</strong></div>
            <span className={`stat-icon tone-${tone}`}><Icon size={22} /></span>
          </div>
        ))}
      </div>

      <section className="overview-section" aria-labelledby="overview-cat-heading">
        <div className="overview-section-head">
          <div>
            <h2 id="overview-cat-heading">Sebaran per kategori</h2>
            <p>Pilih kategori untuk langsung mengelola daftar produknya.</p>
          </div>
          <Link className="text-button" href="/admin/produk">Kelola semua <ArrowUpRight size={15} /></Link>
        </div>
        <div className="overview-categories">
          {categories.map((cat) => {
            const list = products.filter((p) => p.category === cat);
            const published = list.filter((p) => p.status === "published").length;
            const percent = products.length ? Math.round((list.length / products.length) * 100) : 0;
            const { icon: Icon, tone, desc } = categoryMeta[cat];
            return (
              <Link key={cat} href={`/admin/produk?category=${cat}`} className="category-card">
                <div className="category-card-top">
                  <span className={`stat-icon tone-${tone}`}><Icon size={20} /></span>
                  <span className="category-card-arrow"><ArrowUpRight size={16} /></span>
                </div>
                <div className="category-card-body">
                  <h3>{cat}</h3>
                  <p>{desc}</p>
                </div>
                <div className="category-bar"><span style={{ width: `${percent}%` }} /></div>
                <div className="category-card-foot">
                  <strong>{list.length} karya</strong>
                  <span>{published} tayang</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
