import {
  pgTable,
  serial,
  integer,
  varchar,
  text,
  real,
  timestamp,
} from "drizzle-orm/pg-core";
import type { InferSelectModel, InferInsertModel } from "drizzle-orm";

export const watchlistTable = pgTable("watchlist", {
  id: serial("id").primaryKey(),
  tmdbId: integer("tmdb_id").notNull(),
  type: varchar("type", { length: 10 }).notNull(), // 'movie' | 'tv'
  title: varchar("title", { length: 500 }).notNull(),
  posterPath: varchar("poster_path", { length: 500 }),
  releaseYear: integer("release_year"),
  status: varchar("status", { length: 20 }).notNull().default("to_watch"),
  rating: real("rating"), // 1–10, nullable
  notes: text("notes"),
  addedAt: timestamp("added_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type WatchlistItem = InferSelectModel<typeof watchlistTable>;
export type NewWatchlistItem = InferInsertModel<typeof watchlistTable>;
export type MediaType = "movie" | "tv";
export type WatchStatus = "to_watch" | "watching" | "done";
