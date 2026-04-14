import type { WatchlistItem } from "@movie-watchlist/types";
import type { MediaType } from "@movie-watchlist/types";

export type SearchResult = {
  tmdbId: number;
  type: MediaType;
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
};

export type AddPayload = Omit<SearchResult, never>;

export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w200";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(err.error ?? "Request failed");
  }
  return res.json() as Promise<T>;
}

export const api = {
  search: (q: string, type: MediaType) =>
    apiFetch<SearchResult[]>(
      `/api/search?q=${encodeURIComponent(q)}&type=${type}`,
    ),

  getWatchlist: () => apiFetch<WatchlistItem[]>("/api/watchlist"),

  addToWatchlist: (item: AddPayload) =>
    apiFetch<WatchlistItem>("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    }),

  updateWatchlistItem: (
    id: number,
    updates: { status?: string; rating?: number | null; notes?: string | null },
  ) =>
    apiFetch<WatchlistItem>(`/api/watchlist/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    }),

  deleteWatchlistItem: (id: number) =>
    apiFetch<{ ok: boolean }>(`/api/watchlist/${id}`, {
      method: "DELETE",
    }),
};
