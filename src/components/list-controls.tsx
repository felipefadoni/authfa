import Link from "next/link";
import { listingHref, type ListQuery, type Pagination } from "@/lib/pagination";

export function ListFilters({ path, query, placeholder, filter }: {
  path: string;
  query: ListQuery;
  placeholder: string;
  filter?: { label: string; options: { value: string; label: string }[] };
}) {
  return (
    <form className="list-filters" action={path} method="get" role="search" aria-label="Filtrar listagem" key={`${query.q}:${query.filter}`}>
      <label className="field list-search">
        <span>Buscar</span>
        <input type="search" name="q" defaultValue={query.q} placeholder={placeholder} />
      </label>
      {filter ? (
        <label className="field list-select">
          <span>{filter.label}</span>
          <select name="filter" defaultValue={query.filter}>
            <option value="">Todos</option>
            {filter.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      ) : null}
      <button className="btn btn-primary" type="submit">Filtrar</button>
      {query.q || query.filter ? <Link className="btn btn-ghost" href={path}>Limpar</Link> : null}
    </form>
  );
}

export function ListPagination({ path, query, pagination }: { path: string; query: ListQuery; pagination: Pagination }) {
  const { total, page, pageSize, totalPages } = pagination;
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  return (
    <div className="list-footer">
      <p role="status">{start}–{end} de {total} registros <span>· {pageSize} por página</span></p>
      <nav className="list-pagination" aria-label="Paginação da listagem">
        {page > 1 ? <Link className="btn btn-ghost" href={listingHref(path, query, page - 1)} rel="prev">Anterior</Link> : <span className="btn btn-ghost" aria-disabled="true">Anterior</span>}
        <span className="page-count">Página <strong>{page}</strong> de {totalPages}</span>
        {page < totalPages ? <Link className="btn btn-ghost" href={listingHref(path, query, page + 1)} rel="next">Próxima</Link> : <span className="btn btn-ghost" aria-disabled="true">Próxima</span>}
      </nav>
    </div>
  );
}
