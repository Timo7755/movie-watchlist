import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { watchlistTable } from "@movie-watchlist/types";

const client = postgres(process.env.DATABASE_URL!);

export const db = drizzle(client, {
  schema: { watchlistTable },
});
