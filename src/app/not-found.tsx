import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default function NotFound() {
  return <><Header /><main id="main" className="container empty-state page-empty"><span className="note-flower">✳</span><h1>Halaman ini belum ditemukan.</h1><p>Produknya mungkin sudah diarsipkan. Masih ada karya lain untuk dijelajahi.</p><Link className="button button-primary" href="/">Kembali ke katalog</Link></main><Footer /></>;
}
