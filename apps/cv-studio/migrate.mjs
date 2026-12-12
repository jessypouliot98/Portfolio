// Applies pending Drizzle migrations from ./drizzle. Runs on container start and via `npm run migrate`.
// Uses DATABASE_URL, or PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD when it is unset.
import {drizzle} from "drizzle-orm/postgres-js";
import {migrate} from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const options = {max: 1, onnotice: () => {}};
if (!process.env.DATABASE_URL && !process.env.PGHOST) throw Error("Set DATABASE_URL or PGHOST/PGUSER/PGPASSWORD/PGDATABASE");
const client = process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL, options) : postgres(options);
try {
  await migrate(drizzle(client), {migrationsFolder: new URL("./drizzle", import.meta.url).pathname});
} finally {
  await client.end();
}
