"use client";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { ListEnd, Package, ListStart, Check, Eye, ImagePlus, LoaderCircle, MessageCircle, Save, Trash2 } from "lucide-react";
import { saveProductAction } from "@/app/admin/actions";
import { categories, MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH, statuses, type Product } from "@/lib/product";
import { ProductCard } from "./product-card";

const initial: Product = { id: "", slug: "preview", title: "", brand: "", category: "Fashion", price: 0, description: "", whatsapp: "", location: "Kota Bandung", images: [], status: "draft", created_at: "" };
const statusLabels = { draft: "Draft", published: "Tayang", archived: "Arsip" };

export function ProductEditor({ product }: { product?: Product }) {
  const [state, action, pending] = useActionState(saveProductAction, {});
  const [values, setValues] = useState<Product>(product || initial);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const fields = state.fields || {};
  const update = <K extends keyof Product>(key: K, value: Product[K]) => setValues((old) => ({ ...old, [key]: value }));
  const error = (field: string) => fields[field] && <span className="field-error" id={`error-${field}`}>{fields[field][0]}</span>;
  const aria = (field: string) => ({ "aria-invalid": Boolean(fields[field]), "aria-describedby": fields[field] ? `error-${field}` : undefined });

  async function upload(files: FileList | File[]) {
    if (uploading) return;
    setUploadError("");
    if (values.images.length + files.length > 4) { setUploadError("Maksimal 4 foto untuk satu produk."); return; }
    setUploading(true);
    const added: string[] = [];
    try {
      for (const file of Array.from(files)) {
        if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 2 * 1024 * 1024) throw new Error("Gunakan foto JPG, PNG, atau WebP maksimal 2 MB per foto.");
        const form = new FormData(); form.set("file", file);
        const response = await fetch("/api/upload", { method: "POST", body: form });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unggah foto gagal.");
        added.push(result.url);
      }
    } catch (error) { setUploadError(error instanceof Error ? error.message : "Unggah foto gagal. Silakan coba lagi."); }
    finally {
      if (added.length) setValues((old) => ({ ...old, images: [...old.images, ...added] }));
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function move(index: number, direction: number) {
    const images = [...values.images];
    [images[index], images[index + direction]] = [images[index + direction], images[index]];
    update("images", images);
  }

  return <>
    <Link href="/admin/produk" className="back-link"><Package size={16} />Kembali ke daftar produk</Link>
    <div className="admin-page-heading editor-heading"><div><h1>{product ? "Edit produk" : "Tambah karya baru."}</h1><span>Lengkapi detailnya, biarkan karyanya bercerita.</span></div></div>
    <form action={action} className="editor-layout">
      <input type="hidden" name="id" value={values.id} /><input type="hidden" name="images" value={JSON.stringify(values.images)} /><input type="hidden" name="price" value={values.price} />
      <div className="editor-main">
        <section className="editor-section">
          <div className="editor-section-heading">
            <div className="editor-section-title"><span className="editor-step-badge">01</span><h2>Foto produk</h2></div>
            <span>{values.images.length} / 4 foto</span>
          </div>
          <p>Foto pertama tampil sebagai sampul katalog. Gunakan tombol urut untuk mengubah posisi foto.</p>
          <input className="sr-only" type="file" ref={fileInput} accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => { if (event.target.files) void upload(event.target.files); }} tabIndex={-1} />
          <div className="editor-photos">
            {values.images.map((image, index) => (
              <div className="editor-photo" key={`${image}-${index}`}>
                <div className="editor-photo-thumb">
                  <img src={image} alt={`Foto produk ${index + 1}`} width="200" height="200" />
                  {!index && <span className="cover-badge">Sampul</span>}
                </div>
                <div className="photo-actions">
                  <button type="button" className="icon-button" aria-label={`Pindahkan foto ${index + 1} ke depan`} disabled={!index || uploading || pending} onClick={() => move(index, -1)}><ListStart size={15} /></button>
                  <button type="button" className="icon-button" aria-label={`Pindahkan foto ${index + 1} ke belakang`} disabled={index === values.images.length - 1 || uploading || pending} onClick={() => move(index, 1)}><ListEnd size={15} /></button>
                  <button type="button" className="icon-button photo-delete" aria-label={`Hapus foto ${index + 1}`} disabled={uploading || pending} onClick={() => update("images", values.images.filter((_, i) => i !== index))}><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
            {values.images.length < 4 && <button className="upload-zone" type="button" disabled={uploading || pending} onClick={() => fileInput.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!pending) void upload(e.dataTransfer.files); }}>{uploading ? <LoaderCircle size={24} className="spin" /> : <ImagePlus size={24} />}<strong>{uploading ? "Mengunggah…" : "Tambah foto"}</strong><span>JPG, PNG, WebP · Maks. 2 MB</span></button>}
          </div>{error("images")}{uploadError && <p className="form-error" role="alert">{uploadError}</p>}
        </section>
        <section className="editor-section">
          <div className="editor-section-heading">
            <div className="editor-section-title"><span className="editor-step-badge">02</span><h2>Informasi produk</h2></div>
          </div>
          <label className="field"><span className="field-head"><span>Nama produk <span className="required">*</span></span><span className={`field-counter ${values.title.length >= MAX_TITLE_LENGTH ? "is-limit" : ""}`} aria-hidden="true">{values.title.length} / {MAX_TITLE_LENGTH}</span></span><input name="title" value={values.title} onChange={(e) => update("title", e.target.value)} placeholder="Contoh: Outer Batik Aruna" minLength={3} maxLength={MAX_TITLE_LENGTH} required {...aria("title")} />{error("title")}</label>
          <div className="form-row"><label className="field">Brand / UMKM <span className="required">*</span><input name="brand" value={values.brand} onChange={(e) => update("brand", e.target.value)} placeholder="Nama brand atau usaha" minLength={2} maxLength={100} required {...aria("brand")} />{error("brand")}</label><label className="field">Kategori <span className="required">*</span><select name="category" value={values.category} onChange={(e) => update("category", e.target.value as Product["category"])}>{categories.map((category) => <option key={category}>{category}</option>)}</select>{error("category")}</label></div>
          <div className="form-row"><label className="field">Harga <span className="required">*</span><span className="price-input"><span>Rp</span><input type="text" inputMode="numeric" placeholder="0" value={values.price ? new Intl.NumberFormat("id-ID").format(values.price) : ""} onChange={(e) => { const digits = e.target.value.replace(/\D/g, "").slice(0, 9); update("price", digits ? Number(digits) : 0); }} required {...aria("price")} /></span>{error("price")}</label><label className="field">Lokasi UMKM<input name="location" value={values.location} onChange={(e) => update("location", e.target.value)} placeholder="Kota Bandung" maxLength={120} {...aria("location")} />{error("location")}</label></div>
          <label className="field"><span className="field-head"><span>Deskripsi produk</span><span className={`field-counter ${values.description.length >= MAX_DESCRIPTION_LENGTH ? "is-limit" : ""}`} aria-hidden="true">{values.description.length} / 1.200</span></span><textarea name="description" value={values.description} onChange={(e) => update("description", e.target.value)} placeholder="Ceritakan bahan, ukuran, keunikan, dan informasi penting lainnya…" rows={7} maxLength={MAX_DESCRIPTION_LENGTH} {...aria("description")} /><span className="field-hint">Maksimal 1.200 karakter. Informasi ukuran dan varian bisa dicantumkan di sini.</span>{error("description")}</label>
        </section>
        <section className="editor-section whatsapp-section">
          <div className="editor-section-heading">
            <div className="editor-section-title"><span className="editor-step-badge">03</span><h2><MessageCircle size={18} />WhatsApp penjual</h2></div>
          </div>
          <p>Pengunjung akan diarahkan ke nomor ini saat menekan tombol “Hubungi UMKM”.</p><label className="field">Nomor WhatsApp<input name="whatsapp" aria-label="Nomor WhatsApp" type="tel" inputMode="tel" autoComplete="tel" value={values.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} placeholder="Contoh: 081234567890" maxLength={30} {...aria("whatsapp")} /><span className="field-hint">Bisa menggunakan format 08… atau 628…. Wajib diisi untuk produk tayang.</span>{error("whatsapp")}</label>
        </section>
      </div>
      <div className="editor-side"><section className="editor-section publish-panel"><h2>Simpan & tampilkan</h2><label className="field">Status produk<select name="status" value={values.status} onChange={(e) => update("status", e.target.value as Product["status"])}>{statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></label><p>{values.status === "published" ? "Produk akan tampil di katalog setelah disimpan." : values.status === "draft" ? "Draft hanya terlihat oleh admin. Lengkapi datanya sebelum diterbitkan." : "Produk disimpan, tetapi tidak tampil di katalog."}</p>{state.error && <p className="form-error" role="alert">{state.error}</p>}<button className="button button-primary" type="submit" disabled={pending || uploading}>{pending ? <LoaderCircle size={17} className="spin" /> : values.status === "published" ? <Check size={17} /> : <Save size={17} />}{pending ? "Menyimpan…" : values.status === "published" ? "Simpan & tayangkan" : "Simpan produk"}</button><Link className="button button-plain" href="/admin/produk">Batal</Link></section>
        <section className="editor-preview"><div><Eye size={16} /><h2>Preview kartu katalog</h2></div><ProductCard preview product={{ ...values, title: values.title || "Nama produk pilihanmu", brand: values.brand || "Nama brand / UMKM" }} /><p>Preview berubah mengikuti isianmu. Simpan produk untuk menerapkan perubahan.</p></section>
      </div>
    </form>
  </>;
}
