import Link from "next/link";
import { Suspense } from "react";
import { LayoutGrid } from "lucide-react";
import { Brand } from "./brand";
import { HeaderSearch } from "./header-search";

export function Header() {
  return <header className="site-header">
    <div className="container header-inner">
      <Brand />
      <Suspense fallback={<div className="header-search search-placeholder" />}><HeaderSearch /></Suspense>
      <nav className="header-nav" aria-label="Navigasi utama">
        <Link href="/#koleksi"><LayoutGrid size={16} aria-hidden="true" />Koleksi</Link>
      </nav>
    </div>
  </header>;
}
