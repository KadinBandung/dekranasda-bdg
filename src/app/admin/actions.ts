"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { endSession, isAdmin, localLogin, requireAdmin } from "@/lib/auth";
import { localMode, supabaseConfigured } from "@/lib/config";
import { supabase } from "@/lib/supabase";
import { getProducts, saveProduct } from "@/lib/repository";
import { normalizePhone, productSchema, safeImagePath, statuses, type Product } from "@/lib/product";

export type FormState = { error?: string; fields?: Record<string, string[]> };
const attempts = new Map<string, { count: number; until: number }>();

export async function loginAction(_previous: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") || "").trim().toLowerCase().slice(0, 254);
  const password = String(form.get("password") || "");
  if (!z.email().safeParse(email).success || !password || password.length > 200) return { error: "Periksa kembali email dan kata sandi." };
  const now = Date.now();
  for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
  if (attempts.size >= 1000 && !attempts.has(email)) return { error: "Terlalu banyak percobaan. Coba lagi dalam satu menit." };
  const attempt = attempts.get(email) || { count: 0, until: now + 60000 };
  if (attempt.count >= 5) return { error: "Terlalu banyak percobaan. Coba lagi dalam satu menit." };
  attempt.count++;
  attempts.set(email, attempt);
  if (localMode) {
    if (!await localLogin(email, password)) return { error: "Email atau kata sandi tidak cocok." };
  } else {
    if (!supabaseConfigured) return { error: "Layanan login belum dikonfigurasi oleh pengelola." };
    const client = await supabase();
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { error: "Email atau kata sandi tidak cocok." };
    if (!await isAdmin()) { await client.auth.signOut({ scope: "local" }); return { error: "Akun ini tidak memiliki akses admin." }; }
  }
  attempts.delete(email);
  redirect("/admin");
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

export async function saveProductAction(_previous: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  let images: unknown;
  try { images = JSON.parse(String(form.get("images") || "[]")); }
  catch { return { error: "Daftar foto tidak valid. Muat ulang halaman dan coba lagi." }; }
  const parsed = productSchema.safeParse({ ...Object.fromEntries(form), images });
  if (!parsed.success) return { error: "Ada data yang perlu diperbaiki.", fields: z.flattenError(parsed.error).fieldErrors };
  if (parsed.data.images.some((image) => !safeImagePath(image, process.env.NEXT_PUBLIC_SUPABASE_URL))) return { error: "Foto harus berasal dari unggahan katalog." };
  const id = String(form.get("id") || "");
  if (id && !z.uuid().safeParse(id).success) return { error: "ID produk tidak valid." };
  const existing = id ? (await getProducts(true)).find((p) => p.id === id) : undefined;
  if (id && !existing) return { error: "Produk ini sudah tidak tersedia. Kembali ke daftar produk." };
  const productId = existing?.id || randomUUID();
  const slug = parsed.data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90) || "produk";
  const product: Product = { ...parsed.data, whatsapp: normalizePhone(parsed.data.whatsapp), id: productId, slug: existing?.slug || `${slug}-${productId.slice(0, 8)}`, created_at: existing?.created_at || new Date().toISOString() };
  try { await saveProduct(product); }
  catch { return { error: "Produk belum berhasil disimpan. Isian tetap ada, silakan coba lagi." }; }
  revalidatePath("/");
  revalidatePath(`/produk/${product.slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/produk");
  redirect(`/admin/produk?notice=${existing ? "updated" : "created"}`);
}

export async function changeStatusAction(form: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  const status = z.enum(statuses).parse(form.get("status"));
  const product = (await getProducts(true)).find((p) => p.id === id);
  if (!product || !productSchema.safeParse({ ...product, status }).success) redirect("/admin/produk?notice=invalid");
  await saveProduct({ ...product, status });
  revalidatePath("/"); revalidatePath(`/produk/${product.slug}`); revalidatePath("/admin"); revalidatePath("/admin/produk");
  redirect("/admin/produk?notice=updated");
}
