import {drizzle} from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

let instance: ReturnType<typeof create> | undefined;
function create(url: string) {
  return drizzle(postgres(url, {max: 2, prepare: false}), {schema});
}

/** Lazily connects so importing this module never needs DATABASE_URL (tests, builds). */
export function db() {
  if (!process.env.DATABASE_URL) throw Error("Set DATABASE_URL");
  return instance ??= create(process.env.DATABASE_URL);
}
