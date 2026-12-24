import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { DatabaseSync } from "node:sqlite";
import type { PriceBreakdown, Quote } from "../lib/pricing";

export function openStore(filename: string) {
  if (filename !== ":memory:") mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`
    CREATE TABLE IF NOT EXISTS quotes (
      id INTEGER PRIMARY KEY, canteen_slug TEXT NOT NULL, details TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS quotes_by_canteen ON quotes (canteen_slug, id DESC);
  `);
  const insert = db.prepare("INSERT INTO quotes (canteen_slug, details) VALUES (?, ?)");
  const recent = db.prepare("SELECT id, details FROM quotes ORDER BY id DESC LIMIT 20");
  const byCanteen = db.prepare("SELECT id, details FROM quotes WHERE canteen_slug = ? ORDER BY id DESC LIMIT 20");
  return {
    save(price: PriceBreakdown): Quote {
      const details = { ...price, createdAt: new Date().toISOString() };
      const { lastInsertRowid } = insert.run(price.canteenSlug, JSON.stringify(details));
      return { ...details, id: `q_${lastInsertRowid}` };
    },
    list(slug?: string): Quote[] {
      const rows = slug ? byCanteen.all(slug) : recent.all();
      return rows.map(row => ({ ...JSON.parse(String(row.details)), id: `q_${row.id}` }));
    },
    close: () => db.close(),
  };
}

let store: ReturnType<typeof openStore> | undefined;
export function getStore() {
  if (store) return store;
  const folder = process.env.VERCEL ? tmpdir() : join(process.cwd(), "data");
  const filename = process.env.QUOTE_DB_PATH || join(folder, "quotes.sqlite");
  store = openStore(filename);
  return store;
}
