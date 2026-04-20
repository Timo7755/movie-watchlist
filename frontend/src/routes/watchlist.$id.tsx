import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "@tanstack/react-form";
import { api, TMDB_IMAGE_BASE } from "../lib/api";
import type { WatchStatus, WatchlistItem } from "@movie-watchlist/types";

export const Route = createFileRoute("/watchlist/$id")({
  component: WatchlistDetailPage,
});

function WatchlistDetailPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: item,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["watchlist", id],
    queryFn: () =>
      api
        .getWatchlist()
        .then((items) => items.find((i) => i.id === Number(id))),
  });

  const updateMutation = useMutation({
    mutationFn: (updates: {
      status?: string;
      rating?: number | null;
      notes?: string | null;
    }) => api.updateWatchlistItem(Number(id), updates),
    onMutate: async (updates) => {
      await queryClient.cancelQueries({ queryKey: ["watchlist"] });
      const prev = queryClient.getQueryData<WatchlistItem[]>(["watchlist"]);
      queryClient.setQueryData<WatchlistItem[]>(["watchlist"], (old = []) =>
        old.map((i) => (i.id === Number(id) ? { ...i, ...updates } : i)),
      );
      return { prev };
    },
    onError: (_err, _updates, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["watchlist"], ctx.prev);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.deleteWatchlistItem(Number(id)),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["watchlist"] });
      const prev = queryClient.getQueryData<WatchlistItem[]>(["watchlist"]);
      queryClient.setQueryData<WatchlistItem[]>(["watchlist"], (old = []) =>
        old.filter((i) => i.id !== Number(id)),
      );
      return { prev };
    },
    onError: (_err, _void, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["watchlist"], ctx.prev);
    },
    onSuccess: () => {
      navigate({ to: "/watchlist" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
    },
  });

  const form = useForm({
    defaultValues: {
      status: (item?.status ?? "to_watch") as WatchStatus,
      rating: item?.rating ?? null,
      notes: item?.notes ?? "",
    },
    onSubmit: async ({ value }) => {
      await updateMutation.mutateAsync({
        status: value.status,
        rating: value.rating,
        notes: value.notes || null,
      });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto animate-pulse">
        <div className="h-4 w-24 bg-gray-100 dark:bg-gray-800 rounded mb-6" />
        <div className="flex gap-6 mb-8">
          <div className="w-28 aspect-[2/3] bg-gray-100 dark:bg-gray-800 rounded-lg shrink-0" />
          <div className="flex flex-col gap-3 pt-2">
            <div className="h-7 w-52 bg-gray-100 dark:bg-gray-800 rounded" />
            <div className="h-4 w-32 bg-gray-100 dark:bg-gray-800 rounded" />
          </div>
        </div>
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-10 bg-gray-100 dark:bg-gray-800 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }
  if (isError || !item) return <p className="text-red-500">Item not found.</p>;

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        to="/watchlist"
        className="text-sm text-gray-500 hover:text-accent mb-6 inline-block"
      >
        ← Back to Watchlist
      </Link>

      <div className="flex gap-6 mb-8">
        <div className="w-28 shrink-0">
          {item.posterPath ? (
            <img
              src={`${TMDB_IMAGE_BASE}${item.posterPath}`}
              alt={item.title}
              className="w-full rounded-lg"
            />
          ) : (
            <div className="w-full aspect-[2/3] bg-gray-200 dark:bg-gray-800 rounded-lg" />
          )}
        </div>
        <div>
          <h1 className="text-3xl font-semibold mb-1">{item.title}</h1>
          <p className="text-gray-500 text-sm">
            {item.releaseYear ?? "Unknown year"} ·{" "}
            {item.type === "movie" ? "Movie" : "TV Show"}
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="flex flex-col gap-5"
      >
        <form.Field name="status">
          {(field) => (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Status
              </label>
              <select
                value={field.state.value}
                onChange={(e) =>
                  field.handleChange(e.target.value as WatchStatus)
                }
                className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="to_watch">To Watch</option>
                <option value="watching">Watching</option>
                <option value="done">Done</option>
              </select>
            </div>
          )}
        </form.Field>

        <form.Field name="rating">
          {(field) => (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Rating (1–10)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                step={0.5}
                value={field.state.value ?? ""}
                onChange={(e) =>
                  field.handleChange(
                    e.target.value ? Number(e.target.value) : null,
                  )
                }
                placeholder="No rating yet"
                className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-accent w-40"
              />
            </div>
          )}
        </form.Field>

        <form.Field name="notes">
          {(field) => (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Notes
              </label>
              <textarea
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="Any thoughts..."
                rows={4}
                className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              />
            </div>
          )}
        </form.Field>

        <div className="flex items-center gap-4 pt-2">
          <form.Subscribe selector={(s) => s.isSubmitting}>
            {(isSubmitting) => (
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-accent text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save changes"}
              </button>
            )}
          </form.Subscribe>

          <button
            type="button"
            onClick={() => {
              if (confirm("Remove this from your watchlist?")) {
                deleteMutation.mutate();
              }
            }}
            className="text-red-500 hover:text-red-600 text-sm"
          >
            Remove from watchlist
          </button>
        </div>
      </form>
    </div>
  );
}
