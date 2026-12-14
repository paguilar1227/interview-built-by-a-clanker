// B2: the auth gate must refuse unauthenticated requests with 401 by default,
// i.e. WITHOUT ENFORCE_AUTH being set. Runs against the real server bootstrap (index.ts);
// index.ts listens on import, so Fastify is wrapped to capture the instance and make listen() a no-op.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import type { FastifyInstance } from "fastify";

const captured = vi.hoisted(() => {
  // The rule must hold with the default environment: make sure the flag is unset before the app loads.
  delete process.env.ENFORCE_AUTH;
  return { app: undefined as unknown as import("fastify").FastifyInstance };
});

vi.mock("fastify", async () => {
  const mod = await vi.importActual<typeof import("fastify")>("fastify");
  const factory = (...args: unknown[]) => {
    const app = (mod.default as unknown as (...a: unknown[]) => FastifyInstance)({ logger: false });
    (app as unknown as { listen: () => Promise<string> }).listen = async () => "http://test";
    captured.app = app;
    return app;
  };
  return { ...mod, default: factory };
});

let app: FastifyInstance;

beforeAll(async () => {
  delete process.env.ENFORCE_AUTH;
  await import("./index.js");
  app = captured.app;
  await app.ready();
});
afterAll(async () => {
  await app.close();
});

const bearer = (token: string) => ({ authorization: `Bearer ${token}` });

async function registerAlice() {
  const res = await app.inject({
    method: "POST",
    url: "/auth/register",
    payload: { username: "alice", email: "alice@example.com", password: "secret12" },
  });
  expect(res.statusCode).toBe(201);
  return res.json() as { token: string; user: { id: string; email: string } };
}

const protectedRoutes: Array<[string, "GET" | "POST", string]> = [
  ["auth/me", "GET", "/auth/me"],
  ["cart", "GET", "/cart"],
  ["favorites", "GET", "/favorites"],
  ["checkout", "POST", "/checkout"],
];

describe("auth gate runs with ENFORCE_AUTH unset", () => {
  it("the environment has no ENFORCE_AUTH", () => {
    expect(process.env.ENFORCE_AUTH).toBeUndefined();
  });

  it("GET /auth/me with no Authorization header is 401 {error:'Unauthorized'} (E1)", async () => {
    const res = await app.inject({ method: "GET", url: "/auth/me" });
    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: "Unauthorized" });
  });

  it.each(protectedRoutes)("%s without a token is 401 {error:'Unauthorized'} (E1)", async (_n, method, url) => {
    const res = await app.inject({ method, url });
    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: "Unauthorized" });
  });

  it("GET /auth/me with 'Bearer garbage' is 401 (E2)", async () => {
    const res = await app.inject({ method: "GET", url: "/auth/me", headers: bearer("garbage") });
    expect(res.statusCode).toBe(401);
  });

  it.each(protectedRoutes)("%s with 'Bearer garbage' is 401 (E2)", async (_n, method, url) => {
    const res = await app.inject({ method, url, headers: bearer("garbage") });
    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: "Unauthorized" });
  });

  it("GET /auth/me with a non-Bearer authorization header is 401 (E2, malformed)", async () => {
    const res = await app.inject({ method: "GET", url: "/auth/me", headers: { authorization: "Basic YWxpY2U6c2VjcmV0" } });
    expect(res.statusCode).toBe(401);
  });

  it("GET /cart with a token signed by another secret is 401 (E2, other secret)", async () => {
    const { default: Fastify } = await import("fastify");
    const jwt = (await import("@fastify/jwt")).default;
    const other = Fastify();
    await other.register(jwt, { secret: "some-other-secret" });
    const token = other.jwt.sign({ id: "user-1", email: "a@b.co" });
    await other.close();
    const res = await app.inject({ method: "GET", url: "/cart", headers: bearer(token) });
    expect(res.statusCode).toBe(401);
  });

  it("GET /auth/me with the token from register is 200 {id, username:'alice', email} (E3)", async () => {
    const { token, user } = await registerAlice();
    const res = await app.inject({ method: "GET", url: "/auth/me", headers: bearer(token) });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ id: user.id, username: "alice", email: "alice@example.com" });
  });

  it("GET /cart with a valid token passes the gate and answers 200 (E3, valid token passes)", async () => {
    const reg = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: { username: "bob", email: "bob@example.com", password: "secret12" },
    });
    const { token } = reg.json() as { token: string };
    const res = await app.inject({ method: "GET", url: "/cart", headers: bearer(token) });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ items: [], total: 0 });
  });

  it("GET /health with no token is still 200 (E4)", async () => {
    const res = await app.inject({ method: "GET", url: "/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: "ok" });
  });

  it("GET /personas with no token is still 200 (E4)", async () => {
    const res = await app.inject({ method: "GET", url: "/personas" });
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.json())).toBe(true);
  });
});
