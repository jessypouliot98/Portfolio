import {readFile,readdir} from "node:fs/promises";
import postgres from "postgres";

if (!process.env.DATABASE_URL) throw Error("Set DATABASE_URL");
const db=postgres(process.env.DATABASE_URL,{max:1});
const directory=new URL("./migrations/",import.meta.url);
try {
  await db.begin(async tx=>{
    await tx`SELECT pg_advisory_xact_lock(98260734)`;
    await tx`CREATE TABLE IF NOT EXISTS schema_migrations (filename text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`;
    const applied=new Set((await tx`SELECT filename FROM schema_migrations`).map(row=>row.filename));
    for (const file of (await readdir(directory)).filter(name=>/^\d+_.*\.sql$/.test(name)).sort()) {
      if (applied.has(file)) continue;
      await tx.unsafe(await readFile(new URL(file,directory),"utf8"));
      await tx`INSERT INTO schema_migrations(filename) VALUES (${file})`;
    }
  });
} finally {
  await db.end();
}
