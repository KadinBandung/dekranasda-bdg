import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutGrid, LockKeyhole } from "lucide-react";
import { Brand } from "@/components/brand";
import { Ornament } from "@/components/ornament";
import { LoginForm } from "@/components/login-form";
import { isAdmin } from "@/lib/auth";
import { localMode } from "@/lib/config";

export const metadata = { title: "Masuk admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main id="main" className="login-page">
      <div className="login-art">
        <Brand />
        <div>
          <span className="login-eyebrow"><span />Katalog resmi · Kota Bandung</span>
          <h1>
            <span className="login-line-1">Di balik karya,</span>
            <span className="login-line-2"><em>ada cerita.</em></span>
          </h1>
          <p>Ruang untuk merawat koleksi<br />dan mempertemukannya dengan lebih banyak orang.</p>
        </div>
        <Ornament className="login-ornament" />
        <div className="login-art-bottom">
          <span>Dekranasda Kota Bandung</span>
          <span>Fashion · Kriya · Kuliner</span>
        </div>
      </div>
      <div className="login-panel">
        <Link className="back-link" href="/"><LayoutGrid size={16} />Kembali ke katalog</Link>
        <div className="login-box">
          <span className="login-lock"><LockKeyhole size={20} /></span>
          <h2>Selamat datang kembali.</h2>
          <p>Masuk untuk mengelola katalog produk.</p>
          <LoginForm />
          {localMode && <p className="local-mode-note">Mode lokal · akun admin tersedia di berkas <code>.env.local</code>.</p>}
        </div>
        <small className="login-bottom">Akses khusus pengelola Dekranasda Kota Bandung.</small>
      </div>
    </main>
  );
}
