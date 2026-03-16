import db from "./bd";

const count = db
  .prepare("SELECT COUNT(*) as total FROM products")
  .get() as { total: number };

if (count.total === 0) {
  const insert = db.prepare(`
    INSERT INTO products (name, description, price, image)
    VALUES (?, ?, ?, ?)
  `);

  const insertMany = db.transaction(() => {
    for (let i = 1; i <= 100; i++) {
      insert.run(
        `Product ${i}`,
        `Description for product ${i}`,
        Number((Math.random() * 90 + 10).toFixed(2)),
        null
      );
    }
  });

  insertMany();

  console.log("Seed executed: 100 products inserted");
}