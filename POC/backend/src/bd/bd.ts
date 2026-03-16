import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const dbPath = path.join(process.cwd(), "data", "database.sqlite");

console.log("DB PATH:", dbPath);

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);

const schema = fs.readFileSync(
  path.join(process.cwd(), "src", "bd", "schema.sql"),
  "utf-8"
);

db.exec(schema);

export default db;