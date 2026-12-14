export const PAGE_SIZE = 30;

export type ListQuery = { q: string; filter: string; page: number };
export type Pagination = { total: number; page: number; pageSize: number; totalPages: number };
export type Paginated<T> = Pagination & { rows: T[] };

export function normalizePage(value: string | number) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function paginationFor(total: number, requestedPage: number): Pagination {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return { total, page: Math.min(normalizePage(requestedPage), totalPages), pageSize: PAGE_SIZE, totalPages };
}

export function listingHref(path: string, query: ListQuery, page: number) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.filter) params.set("filter", query.filter);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}
