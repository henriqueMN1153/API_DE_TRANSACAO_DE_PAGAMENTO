import { open } from "sqlite";
import sqlite3 from "sqlite3";
import path from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "db.sqlite");

mkdirSync(__dirname, { recursive: true });
if (!existsSync(dbPath)) writeFileSync(dbPath, "");

const db = await open({
    filename: dbPath,
    driver: sqlite3.Database,
});

export default db;