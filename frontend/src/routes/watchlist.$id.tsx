import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/watchlist/$id")({
  component: () => {
    const { id } = Route.useParams();
    return (
      <div>
        <h1 className="text-3xl font-semibold mb-4">Item #{id}</h1>
        <p className="text-gray-500">
          Movie/show details and edit form will appear here.
        </p>
      </div>
    );
  },
});
