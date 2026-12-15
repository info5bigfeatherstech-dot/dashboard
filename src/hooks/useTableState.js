"use client";

import { useState, useCallback } from "react";

/**
 * Reusable table query-state hook for pagination, search, sorting, and filters.
 */
export function useTableState(initial = {}) {
  const [page, setPage] = useState(initial.page ?? 1);
  const [limit, setLimitState] = useState(initial.limit ?? 10);
  const [search, setSearchState] = useState(initial.search ?? "");
  const [sort, setSortState] = useState(initial.sort ?? "");
  const [filters, setFiltersState] = useState(initial.filters ?? {});

  const setSearch = useCallback((value) => {
    setSearchState(value);
    setPage(1);
  }, []);

  const setLimit = useCallback((value) => {
    setLimitState(Number(value));
    setPage(1);
  }, []);

  const setSort = useCallback((value) => {
    setSortState(value);
    setPage(1);
  }, []);

  const setFilter = useCallback((key, value) => {
    setFiltersState((prev) => {
      const next = { ...prev };
      if (value === undefined || value === null || value === "" || value === "all") {
        delete next[key];
      } else {
        next[key] = value;
      }
      return next;
    });
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState({});
    setSearchState("");
    setSortState(initial.sort ?? "");
    setPage(1);
  }, [initial.sort]);

  return {
    page,
    limit,
    search,
    sort,
    filters,
    setPage,
    setLimit,
    setSearch,
    setSort,
    setFilter,
    resetFilters,
    queryParams: {
      page,
      limit,
      search,
      sort,
      ...filters,
    },
  };
}
