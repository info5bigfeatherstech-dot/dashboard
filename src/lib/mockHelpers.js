/**
 * Simulate network latency for mock API responses so loading/skeleton states are visible.
 */
export function mockDelay(ms = 80) {
  return new Promise((resolve) => setTimeout(resolve, Math.min(ms, 80)));
}

/**
 * Apply search, exact-match filters, sorting, and pagination to an in-memory mock array.
 * Returns { data, meta: { total, page, limit, totalPages } }.
 */
export function paginateMockData(items, params = {}, config = {}) {
  const {
    page = 1,
    limit = 10,
    search = "",
    sort = "",
    ...filterParams
  } = params;

  const { searchFields = ["name", "title"], sortMap = {} } = config;

  let result = [...items];

  // 1. Search
  if (search && String(search).trim() !== "") {
    const q = String(search).trim().toLowerCase();
    result = result.filter((item) =>
      searchFields.some((field) => {
        const val = item[field];
        return val !== undefined && val !== null && String(val).toLowerCase().includes(q);
      })
    );
  }

  // 2. Filters
  Object.entries(filterParams).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== "" && val !== "all") {
      result = result.filter(
        (item) => String(item[key]).toLowerCase() === String(val).toLowerCase()
      );
    }
  });

  // 3. Sort
  if (sort && sortMap[sort]) {
    result.sort(sortMap[sort]);
  }

  // 4. Paginate
  const total = result.length;
  const safeLimit = Math.max(1, Number(limit) || 10);
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const start = (safePage - 1) * safeLimit;
  const data = result.slice(start, start + safeLimit);

  return {
    data,
    meta: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages,
    },
  };
}
