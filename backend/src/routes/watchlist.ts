import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { watchlistTable } from "@movie-watchlist/types";
import type { WatchStatus } from "@movie-watchlist/types";

const watchlist = new Hono();

// GET /api/watchlist
watchlist.get("/", async (c) => {
  const items = await db
    .select()
    .from(watchlistTable)
    .orderBy(watchlistTable.addedAt);
  return c.json(items);
});

// POST /api/watchlist
watchlist.post("/", async (c) => {
  const body = await c.req.json();
  const [item] = await db
    .insert(watchlistTable)
    .values({
      tmdbId: body.tmdbId,
      type: body.type,
      title: body.title,
      posterPath: body.posterPath ?? null,
      releaseYear: body.releaseYear ?? null,
      status: "to_watch",
    })
    .returning();
  return c.json(item, 201);
});

// PATCH /api/watchlist/:id
watchlist.patch("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const body = await c.req.json();
  const [item] = await db
    .update(watchlistTable)
    .set({
      status: body.status as WatchStatus | undefined,
      rating: body.rating ?? undefined,
      notes: body.notes ?? undefined,
      updatedAt: new Date(),
    })
    .where(eq(watchlistTable.id, id))
    .returning();
  if (!item) return c.json({ error: "Not found" }, 404);
  return c.json(item);
});

// DELETE /api/watchlist/:id
watchlist.delete("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const [item] = await db
    .delete(watchlistTable)
    .where(eq(watchlistTable.id, id))
    .returning();
  if (!item) return c.json({ error: "Not found" }, 404);
  return c.json({ ok: true });
});

export default watchlist;
