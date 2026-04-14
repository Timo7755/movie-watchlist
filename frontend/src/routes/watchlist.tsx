import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/watchlist")({
  component: () => (
    <div>
      <h1 className="text-3xl font-semibold mb-4">Watchlist</h1>
      <p className="text-gray-500">
        Your saved movies and shows will appear here.
      </p>
    </div>
  ),
});
