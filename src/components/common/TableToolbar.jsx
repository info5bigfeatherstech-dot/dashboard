"use client";

import SearchInput from "@/components/common/SearchInput";
import FilterPopover from "@/components/common/FilterPopover";
import SortDropdown from "@/components/common/SortDropdown";

export default function TableToolbar({
  search = "",
  onSearchChange,
  searchPlaceholder = "Search...",
  filters = {},
  filterOptions = [],
  onFilterChange,
  onResetFilters,
  sort = "",
  sortOptions = [],
  onSortChange,
  leftSlot,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 border-b border-border">
      <div className="flex items-center gap-2">{leftSlot}</div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        {onSearchChange && (
          <SearchInput
            value={search}
            onChange={onSearchChange}
            placeholder={searchPlaceholder}
          />
        )}
        <FilterPopover
          filters={filters}
          filterOptions={filterOptions}
          onFilterChange={onFilterChange}
          onReset={onResetFilters}
        />
        <SortDropdown
          value={sort}
          options={sortOptions}
          onChange={onSortChange}
        />
      </div>
    </div>
  );
}
