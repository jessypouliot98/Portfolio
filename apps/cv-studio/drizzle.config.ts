import {defineConfig} from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: process.env.DATABASE_URL
    ? {url: process.env.DATABASE_URL}
    : {host: process.env.PGHOST ?? "localhost", port: Number(process.env.PGPORT ?? 5432), database: process.env.PGDATABASE ?? "", user: process.env.PGUSER, password: process.env.PGPASSWORD},
});
