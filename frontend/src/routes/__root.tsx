import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

export const Route = createRootRoute({
  component: () => (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex gap-6">
        <Link
          to="/"
          className="font-medium hover:text-accent [&.active]:text-accent"
        >
          Dashboard
        </Link>
        <Link
          to="/search"
          className="font-medium hover:text-accent [&.active]:text-accent"
        >
          Search
        </Link>
        <Link
          to="/watchlist"
          className="font-medium hover:text-accent [&.active]:text-accent"
        >
          Watchlist
        </Link>
      </nav>
      <main className="flex-1 p-6">
        <Outlet />
        <TanStackRouterDevtools />
      </main>
    </div>
  ),
});
