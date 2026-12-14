import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";
import { CONSOLE_COOKIE } from "./server/cookies";

test("proxy envia visitante sem sessão ao login com a URL completa", async () => {
  const target = "/users?q=Maria&filter=active&page=2";
  const response = await proxy(new NextRequest(`https://example.test${target}`));
  const login = new URL(response.headers.get("location") ?? "");
  assert.equal(login.pathname, "/login");
  assert.equal(login.searchParams.get("next"), target);
});

test("proxy preserva filtros quando o cookie de sessão é inválido", async () => {
  const target = "/events?filter=LOGIN_FAILED&page=3";
  const request = new NextRequest(`https://example.test${target}`, { headers: { cookie: `${CONSOLE_COOKIE}=invalid` } });
  const response = await proxy(request);
  const login = new URL(response.headers.get("location") ?? "");
  assert.equal(login.searchParams.get("next"), target);
});
