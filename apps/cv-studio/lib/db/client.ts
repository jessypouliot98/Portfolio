import {drizzle} from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Connects with DATABASE_URL when set; otherwise postgres.js reads PGHOST, PGPORT, PGDATABASE,
 * PGUSER and PGPASSWORD. Separate fields avoid URL-encoding passwords that contain # @ / etc.
 */
export function connect(max: number) {
  const options = {max, prepare: false, onnotice: () => {}};
  if (process.env.DATABASE_URL) return postgres(process.env.DATABASE_URL, options);
  if (!process.env.PGHOST) throw Error("Set DATABASE_URL or PGHOST/PGUSER/PGPASSWORD/PGDATABASE");
  return postgres(options);
}

let instance: ReturnType<typeof create> | undefined;
function create() {
  return drizzle(connect(2), {schema});
}

/** Lazily connects so importing this module never needs database settings (tests, builds). */
export function db() {
  return instance ??= create();
}
