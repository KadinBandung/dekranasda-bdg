"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flower2, LayoutDashboard, LayoutGrid, LogOut, Menu, Package, X } from "lucide-react";
import { Brand } from "./brand";
import { logoutAction } from "@/app/admin/actions";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return (
    <div className="admin-app">
      {open && <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Tutup menu" />}
      <aside className={`admin-sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand">
          <Brand compact />
          <button className="icon-button sidebar-close" aria-label="Tutup menu" onClick={() => setOpen(false)}><X size={20} /></button>
        </div>
        <nav aria-label="Navigasi admin">
          <span className="sidebar-label">Menu utama</span>
          <Link href="/admin" className={pathname === "/admin" ? "active" : ""} onClick={() => setOpen(false)}><LayoutDashboard size={18} />Overview</Link>
          <Link href="/admin/produk" className={pathname.startsWith("/admin/produk") ? "active" : ""} onClick={() => setOpen(false)}><Package size={18} />Daftar produk</Link>
        </nav>
        <div className="sidebar-note">
          <Flower2 size={22} />
          <p>Karya lokal,<br /><em>cerita istimewa.</em></p>
        </div>
        <div className="sidebar-bottom">
          <Link href="/" target="_blank">Lihat katalog <LayoutGrid size={16} /></Link>
          <form action={logoutAction}><button type="submit"><LogOut size={16} />Keluar</button></form>
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <button className="icon-button sidebar-toggle" aria-label="Buka menu" aria-expanded={open} onClick={() => setOpen(!open)}><Menu size={23} /></button>
        </header>
        <main id="main" className="admin-content">{children}</main>
      </div>
    </div>
  );
}
