import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

const globalForPostgres = globalThis as typeof globalThis & {
  postgresClient?: postgres.Sql;
};

const client =
  globalForPostgres.postgresClient ??
  postgres(process.env.DATABASE_URL!, {
    max: 5,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPostgres.postgresClient = client;
}

export const db = drizzle(client, { schema });
