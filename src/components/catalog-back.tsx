"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGrid } from "lucide-react";

export function CatalogBack() {
  const router = useRouter();
  return <Link href="/#koleksi" className="back-link" onClick={(event) => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("dekra:catalog") || "null");
      if (!saved) return;
      const url = new URL(saved.url, window.location.origin);
      if (url.origin !== window.location.origin || url.pathname !== "/" || !Number.isFinite(saved.y) || saved.y < 0) return;
      event.preventDefault();
      sessionStorage.setItem("dekra:restore", String(saved.y));
      router.push(`${url.pathname}${url.search}`, { scroll: false });
    } catch { /* Fall back to the catalog link if session storage is unavailable. */ }
  }}><LayoutGrid size={17} />Kembali ke koleksi</Link>;
}
