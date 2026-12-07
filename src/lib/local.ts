import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import seed from "@/data/products.json";
import { localMode } from "./config";
import type { Product } from "./product";

let database: DatabaseSync;

export function db() {
  if (!localMode) throw new Error("Penyimpanan lokal hanya tersedia di development.");
  if (database) return database;
  mkdirSync(path.join(process.cwd(), ".local"), { recursive: true });
  database = new DatabaseSync(path.join(process.cwd(), ".local/catalog.sqlite"));
  database.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, brand TEXT NOT NULL,
      category TEXT NOT NULL, price INTEGER NOT NULL, description TEXT NOT NULL, whatsapp TEXT NOT NULL,
      location TEXT NOT NULL, images TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS initialization (done INTEGER PRIMARY KEY);`);
  if (!database.prepare("SELECT done FROM initialization").get()) {
    database.exec("BEGIN");
    try {
      for (const item of seed) writeLocal(item as Product);
      database.prepare("INSERT INTO initialization VALUES (1)").run();
      database.exec("COMMIT");
    } catch (error) { database.exec("ROLLBACK"); throw error; }
  }
  return database;
}

export function writeLocal(product: Product) {
  db().prepare(`INSERT INTO products (id,slug,title,brand,category,price,description,whatsapp,location,images,status,created_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
    title=excluded.title,brand=excluded.brand,category=excluded.category,price=excluded.price,
    description=excluded.description,whatsapp=excluded.whatsapp,location=excluded.location,
    images=excluded.images,status=excluded.status`).run(
    product.id, product.slug, product.title, product.brand, product.category, product.price,
    product.description, product.whatsapp, product.location, JSON.stringify(product.images), product.status, product.created_at,
  );
}

export function readLocal(includeDrafts = false): Product[] {
  const rows = includeDrafts
    ? db().prepare("SELECT * FROM products ORDER BY created_at DESC").all()
    : db().prepare("SELECT * FROM products WHERE status = ? ORDER BY created_at DESC").all("published");
  return rows.map((row) => ({ ...row, images: JSON.parse(String(row.images)) })) as Product[];
}
