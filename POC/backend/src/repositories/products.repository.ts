import db from "../bd/bd";

export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string | null;
};

type FindProductsParams = {
  limit: number;
  cursor?: number;
  q?: string;
};

export function findProducts({
  limit,
  cursor,
  q,
}: FindProductsParams): Product[] {
  const params: any[] = [];
  const conditions: string[] = [];

  if (cursor) {
    conditions.push("id > ?");
    params.push(cursor);
  }

  if (q) {
    conditions.push("(name LIKE ? OR description LIKE ?)");
    params.push(`%${q}%`, `%${q}%`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const stmt = db.prepare(`
    SELECT id, name, description, price, image
    FROM products
    ${whereClause}
    ORDER BY id
    LIMIT ?
  `);

  params.push(limit + 1);

  return stmt.all(...params) as Product[];
}