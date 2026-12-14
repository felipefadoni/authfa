import assert from "node:assert/strict";
import { test } from "node:test";
import { listingHref, normalizePage, paginationFor, PAGE_SIZE } from "./pagination";
import { readParams } from "./query";

test("pagina de 30 em 30 e limita a última página", () => {
  assert.equal(PAGE_SIZE, 30);
  for (const [total, pages] of [[0, 1], [1, 1], [30, 1], [31, 2], [60, 2], [61, 3]]) {
    const result = paginationFor(total, 999);
    assert.equal(result.totalPages, pages);
    assert.equal(result.page, pages);
    assert.equal(result.pageSize, 30);
  }
});

test("rejeita páginas inválidas", () => {
  for (const value of ["", "abc", "-1", "0", "1.5", "Infinity", "9007199254740992"]) {
    assert.equal(normalizePage(value), 1);
  }
  assert.equal(normalizePage("2"), 2);
});

test("preserva busca e filtro nos links sem propagar avisos", () => {
  const query = { q: "João & Maria", filter: "active", page: 1 };
  const url = new URL(listingHref("/users", query, 2), "https://example.test");
  assert.equal(url.searchParams.get("q"), query.q);
  assert.equal(url.searchParams.get("filter"), "active");
  assert.equal(url.searchParams.get("page"), "2");
  assert.equal(listingHref("/users", { q: "", filter: "", page: 2 }, 1), "/users");
});

test("interpreta os parâmetros da listagem e mantém avisos dos formulários", async () => {
  const query = await readParams(Promise.resolve({ q: [" Maria ", "outro"], page: "2", filter: "active", saved: "1", error: "erro" }));
  assert.deepEqual(query, { q: "Maria", page: 2, filter: "active", saved: true, error: "erro" });
});
