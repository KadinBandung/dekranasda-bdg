import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link className={`brand ${compact ? "brand-compact" : ""}`} href="/" aria-label="Dekranasda Kota Bandung, beranda katalog">
    <img src="/brand/logo.webp" alt="" width="50" height="50" />
    <span><strong>Dekranasda<span className="brand-dot">.</span></strong><small>Kota Bandung</small></span>
  </Link>;
}
