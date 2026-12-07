import { test } from "node:test";
import assert from "node:assert/strict";
import seed from "../src/data/products.json";
import { filterProducts, normalizePhone, productSchema, safeImagePath, whatsappUrl, type Product } from "../src/lib/product";
import { maxUploadBody, readUploadForm } from "../src/lib/upload";

test("WhatsApp accepts Indonesian formats and rejects malformed or injected values", () => {
  for (const input of ["0812 3456 7890", "+62 812-3456-7890", "6281234567890"]) assert.equal(normalizePhone(input), "6281234567890");
  for (const input of ["javascript:081234567890", "081234567890&text=hijack", "123", "", "+15551234567"]) assert.equal(normalizePhone(input), "");
  const link = whatsappUrl({ whatsapp: "081234567890", title: "Batik & Sutra #1", slug: "batik-sutra" }, "http://localhost:3000");
  const parsed = new URL(link!);
  assert.equal(parsed.host, "wa.me");
  assert.match(parsed.searchParams.get("text")!, /Batik & Sutra #1/);
  assert.match(parsed.searchParams.get("text")!, /http:\/\/localhost:3000\/produk\/batik-sutra/);
});

test("publishing requires photos, description and a valid WhatsApp number", () => {
  const product = { ...seed[0], whatsapp: "081234567890" };
  assert.equal(productSchema.safeParse(product).success, true);
  for (const patch of [{ images: [] }, { images: Array(5).fill("/products/produk-12-0.webp") }, { title: "A".repeat(81) }, { description: "A".repeat(1201) }, { whatsapp: "" }, { price: -1 }, { price: "1 OR 1=1" }, { category: "arbitrary" }, { description: "" }]) assert.equal(productSchema.safeParse({ ...product, ...patch }).success, false);
  assert.equal(productSchema.safeParse({ ...product, images: Array(4).fill("/products/produk-12-0.webp") }).success, true);
  assert.equal(productSchema.safeParse({ ...product, status: "draft", images: [], description: "", whatsapp: "" }).success, true);
});

test("image references reject external hosts, traversal and script URLs", () => {
  const origin = "https://example.supabase.co";
  assert.equal(safeImagePath("/products/produk-12-0.webp"), true);
  assert.equal(safeImagePath("/api/media/12345678-1234-1234-1234-123456789abc.webp"), true);
  const bucket = "/storage/v1/object/public/dekranasda-products/";
  assert.equal(safeImagePath(`${origin}${bucket}image.webp`, origin), true);
  for (const path of ["javascript:alert(1)", "//evil.test/image.webp", "/products/../../secret.webp", `${origin}.evil.test${bucket}x.webp`, `${origin}/storage/v1/object/public/products/x.webp`, `${origin}${bucket}x.svg`, `${origin}${bucket}x.webp#fragment`, `https://user:password@example.supabase.co${bucket}x.webp`]) assert.equal(safeImagePath(path, origin), false);
});

test("upload body limits apply to chunked requests without Content-Length", async () => {
  const form = new FormData();
  form.set("file", new File(["image bytes"], "sample.webp"));
  const request = new Request("http://localhost/api/upload", { method: "POST", body: form });
  assert.equal((await readUploadForm(request)).get("file") instanceof File, true);
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) { controller.enqueue(new Uint8Array(65536)); },
    cancel() { cancelled = true; },
  });
  const chunked = new Request("http://localhost/api/upload", { method: "POST", body: stream, duplex: "half" } as RequestInit);
  assert.equal(chunked.headers.has("content-length"), false);
  await assert.rejects(readUploadForm(chunked), RangeError);
  assert.equal(cancelled, true);
  await assert.rejects(readUploadForm(new Request("http://localhost/api/upload", { method: "POST", headers: { "content-length": String(maxUploadBody + 1) }, body: "x" })), RangeError);
});

test("actual SQLite writes bind SQL payloads as literal values", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const path = await import("node:path");
  const directory = mkdtempSync(path.join(tmpdir(), "dekra-security-"));
  const cwd = process.cwd();
  const previous = { ...process.env };
  try {
    Object.assign(process.env, { NODE_ENV: "development" });
    process.env.LOCAL_DEMO = "true";
    delete process.env.VERCEL;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    process.chdir(directory);
    const { db, writeLocal, readLocal } = await import("../src/lib/local");
    const payload = "'); DROP TABLE products; --";
    const product = { ...seed[0], title: payload, brand: payload } as Product;
    const count = readLocal(true).length;
    writeLocal(product);
    assert.equal(readLocal(true).length, count);
    assert.equal(readLocal(true).find((p) => p.id === product.id)?.title, payload);
    assert.equal(db().prepare("SELECT token FROM sessions WHERE token = ? AND expires > ?").get("' OR 1=1 --", 0), undefined);
    db().close();
  } finally {
    process.chdir(cwd);
    process.env = previous;
    rmSync(directory, { recursive: true, force: true });
  }
});

test("catalog filters combine and SQL-looking searches are treated as ordinary text", () => {
  const products = seed as Product[];
  assert.ok(filterProducts(products, { category: "Kriya" }).every((p) => p.category === "Kriya"));
  const sorted = filterProducts(products, { sort: "price-asc", price: "under" });
  assert.ok(sorted.every((p, i) => p.price < 200000 && (!i || p.price >= sorted[i - 1].price)));
  assert.equal(filterProducts(products, { q: "' OR 1=1; --" }).length, 0);
  assert.ok(filterProducts(products, { q: "kalila", category: "Fashion" }).length >= 1);
  assert.equal(filterProducts(products, { brand: "no-such-brand" }).length, 0);
});
