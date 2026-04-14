import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, TMDB_IMAGE_BASE } from "../lib/api";
import type { SearchResult } from "../lib/api";
import type { MediaType } from "@movie-watchlist/types";

export const Route = createFileRoute("/search")({
  component: SearchPage,
});

function SearchPage() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<MediaType>("movie");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const queryClient = useQueryClient();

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) setSubmittedQuery(query.trim());
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold mb-6">Search</h1>

      <form onSubmit={handleSubmit} className="flex gap-3 mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search movies or TV shows..."
          className="flex-1 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-accent"
        />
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
  onAdd,
}: {
  item: SearchResult;
  isAdding: boolean;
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
        <button
          onClick={onAdd}
          disabled={isAdding}
          className="self-start mt-2 text-sm bg-accent text-white px-4 py-1.5 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isAdding ? "Adding..." : "+ Add to Watchlist"}
        </button>
      </div>
    </li>
  );
}
