import { createFileRoute, Link } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { useQuery } from "@tanstack/react-query";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  type ColumnFiltersState,
} from "@tanstack/react-table";
import { useState } from "react";
import { api, TMDB_IMAGE_BASE } from "../lib/api";
import type { WatchlistItem } from "@movie-watchlist/types";

export const Route = createFileRoute("/watchlist/")({
  component: WatchlistPage,
});

const columnHelper = createColumnHelper<WatchlistItem>();

const columns = [
  columnHelper.display({
    id: "poster",
    header: "",
    cell: (info) => {
      const posterPath = info.row.original.posterPath;
      return posterPath ? (
        <img
          src={`${TMDB_IMAGE_BASE}${posterPath}`}
          alt=""
          className="w-10 rounded"
        />
      ) : (
        <div className="w-10 h-14 bg-gray-200 dark:bg-gray-800 rounded" />
      );
    },
  }),
  columnHelper.accessor("title", {
    header: "Title",
    cell: (info) => (
      <Link
        to="/watchlist/$id"
        params={{ id: String(info.row.original.id) }}
        className="font-medium hover:text-accent"
      >
        {info.getValue()}
      </Link>
    ),
  }),
  columnHelper.accessor("type", {
    header: "Type",
    cell: (info) => (info.getValue() === "movie" ? "Movie" : "TV Show"),
  }),
  columnHelper.accessor("releaseYear", {
    header: "Year",
    cell: (info) => info.getValue() ?? "—",
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: (info) => {
      const map: Record<string, string> = {
        to_watch: "To Watch",
        watching: "Watching",
        done: "Done",
      };
      return map[info.getValue()] ?? info.getValue();
    },
  }),
  columnHelper.accessor("rating", {
    header: "Rating",
    cell: (info) => (info.getValue() != null ? `${info.getValue()}/10` : "—"),
  }),
];

function WatchlistPage() {
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const activeStatus =
    (columnFilters.find((f) => f.id === "status")?.value as string) ?? "all";

  function setStatusFilter(value: string) {
    setColumnFilters(
      value === "all" ? [] : [{ id: "status", value }],
    );
  }

  const {
    data = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["watchlist"],
    queryFn: api.getWatchlist,
  });

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter, columnFilters },
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  });

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto animate-pulse">
        <h1 className="text-3xl font-semibold mb-6">Watchlist</h1>
        <div className="h-10 w-64 bg-gray-100 dark:bg-gray-800 rounded-lg mb-4" />
        <div className="rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 px-4 py-3 border-b border-gray-100 dark:border-gray-800 last:border-0"
            >
              <div className="w-10 h-14 bg-gray-100 dark:bg-gray-800 rounded" />
              <div className="flex-1 flex flex-col gap-2">
                <div className="h-4 w-48 bg-gray-100 dark:bg-gray-800 rounded" />
                <div className="h-3 w-24 bg-gray-100 dark:bg-gray-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (isError) return <p className="text-red-500">Failed to load watchlist.</p>;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-semibold mb-6">Watchlist</h1>

      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Filter titles..."
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-accent w-full max-w-sm"
        />
        <div className="flex gap-1">
          {(["all", "to_watch", "watching", "done"] as const).map((s) => {
            const label: Record<string, string> = {
              all: "All",
              to_watch: "To Watch",
              watching: "Watching",
              done: "Done",
            };
            return (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                  activeStatus === s
                    ? "bg-accent text-white border-accent"
                    : "border-gray-300 dark:border-gray-700 hover:border-accent hover:text-accent"
                }`}
              >
                {label[s]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-900 text-left">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className="px-4 py-3 font-medium text-gray-600 dark:text-gray-400 cursor-pointer select-none"
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                    {header.column.getIsSorted() === "asc"
                      ? " ↑"
                      : header.column.getIsSorted() === "desc"
                        ? " ↓"
                        : ""}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-900"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {table.getRowModel().rows.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  No items found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-4 text-sm text-gray-600 dark:text-gray-400">
        <span>{table.getFilteredRowModel().rows.length} item(s)</span>
        <div className="flex gap-2">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="px-3 py-1 rounded border border-gray-300 dark:border-gray-700 disabled:opacity-40"
          >
            ← Prev
          </button>
          <span className="px-3 py-1">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </span>
          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="px-3 py-1 rounded border border-gray-300 dark:border-gray-700 disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}
