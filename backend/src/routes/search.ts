import { Hono } from "hono";

const search = new Hono();

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

search.get("/", async (c) => {
  const q = c.req.query("q");
  const type = c.req.query("type") ?? "movie";

  if (!q) return c.json({ error: "Missing query parameter: q" }, 400);
  if (type !== "movie" && type !== "tv") {
    return c.json({ error: 'type must be "movie" or "tv"' }, 400);
  }

  const url = `${TMDB_BASE_URL}/search/${type}?query=${encodeURIComponent(q)}&include_adult=false`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    return c.json({ error: "TMDB request failed" }, 502);
  }

  const data = (await response.json()) as {
    results: {
      id: number;
      title?: string;
      name?: string;
      poster_path: string | null;
      release_date?: string;
      first_air_date?: string;
    }[];
  };

  const results = data.results.map((item) => ({
    tmdbId: item.id,
    type,
    title: item.title ?? item.name ?? "Unknown",
    posterPath: item.poster_path,
    releaseYear: item.release_date
      ? new Date(item.release_date).getFullYear()
      : item.first_air_date
        ? new Date(item.first_air_date).getFullYear()
        : null,
  }));

  return c.json(results);
});

export default search;
