import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api, TMDB_IMAGE_BASE } from "../lib/api";

export const Route = createFileRoute("/")({
  component: DashboardPage,
});

function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["watchlist"],
    queryFn: api.getWatchlist,
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto animate-pulse">
        <h1 className="text-3xl font-semibold mb-6">Dashboard</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-xl bg-gray-100 dark:bg-gray-800"
            />
          ))}
        </div>
      </div>
    );
  }

  const items = data ?? [];
  const rated = items.filter((i) => i.rating != null);
  const avgRating =
    rated.length > 0
      ? (rated.reduce((sum, i) => sum + i.rating!, 0) / rated.length).toFixed(1)
      : null;

  const recentlyAdded = [...items]
    .sort(
      (a, b) =>
        new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
    )
    .slice(0, 5);

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
        <StatCard label="Total" value={items.length} />
        <StatCard
          label="To Watch"
          value={items.filter((i) => i.status === "to_watch").length}
        />
        <StatCard
          label="Watching"
          value={items.filter((i) => i.status === "watching").length}
        />
        <StatCard
          label="Done"
          value={items.filter((i) => i.status === "done").length}
        />
        <StatCard label="Avg Rating" value={avgRating ?? "—"} />
      </div>

      {recentlyAdded.length > 0 && (
        <>
          <h2 className="text-lg font-medium mb-3">Recently Added</h2>
          <ul className="flex flex-col gap-2">
            {recentlyAdded.map((item) => (
              <li key={item.id}>
                <Link
                  to="/watchlist/$id"
                  params={{ id: String(item.id) }}
                  className="flex items-center gap-3 border border-gray-200 dark:border-gray-800 rounded-lg px-4 py-2 hover:border-accent transition-colors"
                >
                  {item.posterPath ? (
                    <img
                      src={`${TMDB_IMAGE_BASE}${item.posterPath}`}
                      alt={item.title}
                      className="w-8 rounded shrink-0"
                    />
                  ) : (
                    <div className="w-8 aspect-[2/3] bg-gray-200 dark:bg-gray-800 rounded shrink-0" />
                  )}
                  <span className="flex-1 font-medium text-sm">{item.title}</span>
                  <span className="text-xs text-gray-500">
                    {item.releaseYear ?? "—"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {items.length === 0 && (
        <p className="text-gray-500 text-sm">
          Nothing in your watchlist yet.{" "}
          <Link to="/search" className="text-accent hover:underline">
            Search for something to add.
          </Link>
        </p>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  );
}
