import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: () => (
    <div>
      <h1 className="text-3xl font-semibold mb-4">Dashboard</h1>
      <p className="text-gray-500">Your watchlist stats will appear here.</p>
    </div>
  ),
});
