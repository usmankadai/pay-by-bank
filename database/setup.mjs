// Creates the payments table in the database at DATABASE_URL.
import { readFile } from "node:fs/promises";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL in .env.local first. See docs/database.md.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  await client.query(await readFile(new URL("schema.sql", import.meta.url), "utf8"));
  console.log("The payments table is ready.");
} catch (error) {
  // The code is enough to look up, and never holds the address or password.
  console.error(`Could not set up the database (${error.code ?? "unknown error"}).`);
  console.error("Check that it is running and that DATABASE_URL is right.");
  process.exitCode = 1;
} finally {
  await client.end();
}
