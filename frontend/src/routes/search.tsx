import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, TMDB_IMAGE_BASE } from "../lib/api";
import type { SearchResult } from "../lib/api";
import type { MediaType, WatchlistItem } from "@movie-watchlist/types";

export const Route = createFileRoute("/search")({
  component: SearchPage,
});

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function SearchPage() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<MediaType>("movie");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const queryClient = useQueryClient();

  const debouncedQuery = useDebounce(query, 300);

  const { data: suggestions } = useQuery({
    queryKey: ["suggestions", debouncedQuery, type],
    queryFn: () => api.search(debouncedQuery, type),
    enabled: debouncedQuery.length >= 2,
  });

  const { data: watchlist } = useQuery({
    queryKey: ["watchlist"],
    queryFn: api.getWatchlist,
  });

  const watchlistIds = new Set(watchlist?.map((item) => item.tmdbId) ?? []);

  const { data, isFetching, isError } = useQuery({
    queryKey: ["search", submittedQuery, type],
    queryFn: () => api.search(submittedQuery, type),
    enabled: submittedQuery.length > 0,
  });

  const {
    mutate: addItem,
    isPending,
    variables,
  } = useMutation({
    mutationFn: api.addToWatchlist,
    onMutate: async (newItem) => {
      await queryClient.cancelQueries({ queryKey: ["watchlist"] });
      const prev = queryClient.getQueryData<WatchlistItem[]>(["watchlist"]);
      queryClient.setQueryData<WatchlistItem[]>(["watchlist"], (old = []) => [
        ...old,
        {
          ...newItem,
          id: -1,
          status: "to_watch",
          rating: null,
          notes: null,
          addedAt: new Date(),
          updatedAt: new Date(),
        } as WatchlistItem,
      ]);
      return { prev };
    },
    onError: (_err, _item, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["watchlist"], ctx.prev);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      setSubmittedQuery(query.trim());
      setShowSuggestions(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold mb-6">Search</h1>

      <form onSubmit={handleSubmit} className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            placeholder="Search movies or TV shows..."
            className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-accent"
          />
          {showSuggestions && suggestions && suggestions.length > 0 && (
            <ul className="absolute top-full left-0 right-0 z-10 mt-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-64 overflow-y-auto">
              {suggestions.slice(0, 6).map((item) => (
                <li key={item.tmdbId}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setQuery(item.title);
                      setSubmittedQuery(item.title);
                      setShowSuggestions(false);
                    }}
                    className="w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    {item.posterPath ? (
                      <img
                        src={`${TMDB_IMAGE_BASE}${item.posterPath}`}
                        alt={item.title}
                        className="w-8 rounded shrink-0"
                      />
                    ) : (
                      <div className="w-8 aspect-[2/3] bg-gray-200 dark:bg-gray-700 rounded shrink-0" />
                    )}
                    <span className="flex flex-col">
                      <span className="text-sm font-medium">{item.title}</span>
                      <span className="text-xs text-gray-500">
                        {item.releaseYear ?? "Unknown"} ·{" "}
                        {item.type === "movie" ? "Movie" : "TV"}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as MediaType)}
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="movie">Movie</option>
          <option value="tv">TV Show</option>
        </select>
        <button
          type="submit"
          className="bg-accent text-white px-5 py-2 rounded-lg hover:opacity-90 transition-opacity"
        >
          Search
        </button>
      </form>

      {isFetching && <p className="text-gray-500">Searching...</p>}
      {isError && (
        <p className="text-red-500">Something went wrong. Try again.</p>
      )}

      {data && (
        <ul className="flex flex-col gap-4">
          {data.map((item) => (
            <SearchResultItem
              key={item.tmdbId}
              item={item}
              isAdding={isPending && variables?.tmdbId === item.tmdbId}
              isInWatchlist={watchlistIds.has(item.tmdbId)}
              onAdd={() => addItem(item)}
            />
          ))}
          {data.length === 0 && (
            <p className="text-gray-500">No results found.</p>
          )}
        </ul>
      )}
    </div>
  );
}

function SearchResultItem({
  item,
  isAdding,
  isInWatchlist,
  onAdd,
}: {
  item: SearchResult;
  isAdding: boolean;
  isInWatchlist: boolean;
  onAdd: () => void;
}) {
  return (
    <li className="flex gap-4 border border-gray-200 dark:border-gray-800 rounded-lg p-4">
      <div className="w-16 shrink-0">
        {item.posterPath ? (
          <img
            src={`${TMDB_IMAGE_BASE}${item.posterPath}`}
            alt={item.title}
            className="w-full rounded"
          />
        ) : (
          <div className="w-full aspect-[2/3] bg-gray-200 dark:bg-gray-800 rounded flex items-center justify-center text-xs text-gray-400">
            No image
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between">
        <div>
          <p className="font-medium text-gray-900 dark:text-gray-100">
            {item.title}
          </p>
          <p className="text-sm text-gray-500">
            {item.releaseYear ?? "Unknown year"} ·{" "}
            {item.type === "movie" ? "Movie" : "TV Show"}
          </p>
        </div>
        {isInWatchlist ? (
          <span className="self-start mt-2 text-sm px-4 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500">
            ✓ In Watchlist
          </span>
        ) : (
          <button
            onClick={onAdd}
            disabled={isAdding}
            className="self-start mt-2 text-sm bg-accent text-white px-4 py-1.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isAdding ? "Adding..." : "+ Add to Watchlist"}
          </button>
        )}
      </div>
    </li>
  );
}
