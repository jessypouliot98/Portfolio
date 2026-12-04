// Applies pending Drizzle migrations from ./drizzle. Runs on container start and via `npm run migrate`.
import {drizzle} from "drizzle-orm/postgres-js";
import {migrate} from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

if (!process.env.DATABASE_URL) throw Error("Set DATABASE_URL");
const client = postgres(process.env.DATABASE_URL, {max: 1, onnotice: () => {}});
try {
  await migrate(drizzle(client), {migrationsFolder: new URL("./drizzle", import.meta.url).pathname});
} finally {
  await client.end();
}
