import assert from "node:assert/strict";
import { test } from "node:test";
import { loginHref, safeNext } from "./login-return";
import { listingHref } from "./pagination";
import { readParams } from "./query";

test("link compartilhado mantém busca, filtro e página ao passar pelo login", async () => {
  const original = listingHref("/users", { q: "João & Maria", filter: "active", page: 2 }, 2);
  const login = new URL(loginHref(original), "https://example.test");
  const destination = safeNext(login.searchParams.get("next") ?? "");
  assert.equal(destination, original);
  const url = new URL(destination, "https://example.test");
  const query = await readParams(Promise.resolve(Object.fromEntries(url.searchParams)));
  assert.equal(query.q, "João & Maria");
  assert.equal(query.filter, "active");
  assert.equal(query.page, 2);
});

test("erro de autenticação não altera o destino nem mistura os parâmetros", () => {
  const next = "/clients?q=site&filter=public&page=3";
  const url = new URL(loginHref(next, "Usuário ou senha inválidos."), "https://example.test");
  assert.equal(url.searchParams.get("next"), next);
  assert.equal(url.searchParams.get("error"), "Usuário ou senha inválidos.");
  assert.equal([...url.searchParams.keys()].length, 2);
  assert.equal(safeNext(url.searchParams.get("next") ?? ""), next);
});

test("aceita destinos internos e rejeita destinos externos e loops de login", () => {
  assert.equal(safeNext("/events?filter=LOGIN&page=2"), "/events?filter=LOGIN&page=2");
  assert.equal(safeNext("/?q=teste"), "/?q=teste");
  for (const value of ["", "https://evil.test", "//evil.test", "/\\evil.test", "/login?next=/users", "/%6cogin", "/users/../login", "/%2f%2fevil.test", "/users\n", "/%zz"]) {
    assert.equal(safeNext(value), "/", value);
  }
});
