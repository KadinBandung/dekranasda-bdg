import { z } from "zod";

export const productBucket = "dekranasda-products";

export const categories = ["Fashion", "Kriya", "Kuliner"] as const;
export const statuses = ["draft", "published", "archived"] as const;
export const statusNames: Record<typeof statuses[number], string> = { published: "Tayang", draft: "Draft", archived: "Arsip" };
export const MAX_TITLE_LENGTH = 80;
export const MAX_DESCRIPTION_LENGTH = 1200;

export type Product = {
  id: string;
  slug: string;
  title: string;
  brand: string;
  category: typeof categories[number];
  price: number;
  description: string;
  whatsapp: string;
  location: string;
  images: string[];
  status: typeof statuses[number];
  created_at: string;
};

export const rupiah = (value: number) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(value);

export function normalizePhone(value: string) {
  if (!/^[+\d\s()-]*$/.test(value)) return "";
  const digits = value.replace(/\D/g, "");
  const phone = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return /^628\d{7,11}$/.test(phone) ? phone : "";
}

export function whatsappUrl(product: Pick<Product, "whatsapp" | "title" | "slug">, origin: string) {
  const phone = normalizePhone(product.whatsapp);
  if (!phone) return null;
  const link = new URL(`/produk/${encodeURIComponent(product.slug)}`, origin).href;
  const text = `Halo, saya tertarik dengan produk ${product.title} yang saya lihat di katalog Dekranasda: ${link}. Apakah masih tersedia?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export const productSchema = z.object({
  title: z.string().trim().min(3, "Nama produk minimal 3 karakter.").max(MAX_TITLE_LENGTH, "Nama produk maksimal 80 karakter."),
  brand: z.string().trim().min(2, "Isi nama brand / UMKM.").max(100),
  category: z.enum(categories),
  price: z.coerce.number().int().min(0).max(999999999),
  description: z.string().trim().max(MAX_DESCRIPTION_LENGTH, "Deskripsi produk maksimal 1.200 karakter."),
  whatsapp: z.string().trim().max(30),
  location: z.string().trim().max(120),
  images: z.array(z.string().max(600)).max(4, "Maksimal 4 foto untuk satu produk."),
  status: z.enum(statuses),
}).superRefine((data, ctx) => {
  if (data.whatsapp && !normalizePhone(data.whatsapp)) {
    ctx.addIssue({ code: "custom", path: ["whatsapp"], message: "Gunakan nomor WA Indonesia yang valid, misalnya 081234567890." });
  }
  if (data.status === "published") {
    if (!normalizePhone(data.whatsapp)) ctx.addIssue({ code: "custom", path: ["whatsapp"], message: "Nomor WhatsApp wajib diisi sebelum tayang." });
    if (!data.images.length) ctx.addIssue({ code: "custom", path: ["images"], message: "Tambahkan minimal satu foto sebelum tayang." });
    if (data.description.length < 10) ctx.addIssue({ code: "custom", path: ["description"], message: "Isi deskripsi minimal 10 karakter sebelum tayang." });
  }
});

export type ProductInput = z.infer<typeof productSchema>;

export function safeImagePath(value: string, supabaseUrl?: string) {
  if (/^\/products\/[a-z0-9-]+\.webp$/.test(value)) return true;
  if (/^\/api\/media\/[a-f0-9-]{36}\.webp$/.test(value)) return true;
  if (!supabaseUrl) return false;
  try {
    const url = new URL(value);
    const prefix = `/storage/v1/object/public/${productBucket}/`;
    return url.protocol === "https:" && url.origin === new URL(supabaseUrl).origin &&
      url.pathname.startsWith(prefix) && /^[a-z0-9-]+\.webp$/.test(url.pathname.slice(prefix.length)) &&
      !url.search && !url.hash && !url.username && !url.password;
  } catch { return false; }
}

export function filterProducts(products: Product[], query: { q?: string; category?: string; brand?: string; price?: string; sort?: string }) {
  const search = (query.q || "").trim().slice(0, 100).toLocaleLowerCase("id-ID");
  return products.filter((p) =>
    (!search || `${p.title} ${p.brand}`.toLocaleLowerCase("id-ID").includes(search)) &&
    (!query.category || query.category === "Semua" || p.category === query.category) &&
    (!query.brand || p.brand === query.brand) &&
    (!query.price || (query.price === "under" ? p.price < 200000 : query.price === "middle" ? p.price >= 200000 && p.price <= 500000 : query.price === "over" ? p.price > 500000 : true))
  ).sort((a, b) => query.sort === "price-asc" ? a.price - b.price : query.sort === "price-desc" ? b.price - a.price : b.created_at.localeCompare(a.created_at));
}
