import "server-only";
import { localMode, supabaseConfigured } from "./config";
import { supabase } from "./supabase";
import { requireAdmin } from "./auth";
import type { Product } from "./product";

export async function getProducts(includeDrafts = false): Promise<Product[]> {
  if (includeDrafts) await requireAdmin();
  if (localMode) return (await import("./local")).readLocal(includeDrafts);
  if (!supabaseConfigured) throw new Error("Supabase belum dikonfigurasi.");
  const client = await supabase();
  let query = client.from("dekranasda_products").select("*").order("created_at", { ascending: false });
  if (!includeDrafts) query = query.eq("status", "published");
  const { data, error } = await query;
  if (error) throw new Error("Katalog belum dapat dimuat.");
  return data as Product[];
}

export async function saveProduct(product: Product) {
  await requireAdmin();
  if (localMode) return (await import("./local")).writeLocal(product);
  const { error } = await (await supabase()).from("dekranasda_products").upsert(product);
  if (error) throw new Error("Produk gagal disimpan. Silakan coba lagi.");
}
