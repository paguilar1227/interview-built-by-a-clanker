// B3: the API's CORS policy must allow every method the web client uses.
// index.ts listens on import, so Fastify is wrapped to capture the instance and make listen() a no-op
// (no real port is bound).
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import type { FastifyInstance } from "fastify";

const captured = vi.hoisted(() => ({ app: undefined as unknown as import("fastify").FastifyInstance }));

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

const ORIGIN = "http://localhost:5173";
let app: FastifyInstance;

beforeAll(async () => {
  await import("./index.js");
  app = captured.app;
  await app.ready();
});

afterAll(async () => {
  await app?.close();
});

function preflight(url: string, method: string) {
  return app.inject({
    method: "OPTIONS",
    url,
    headers: {
      origin: ORIGIN,
      "access-control-request-method": method,
      "access-control-request-headers": "authorization,content-type",
    },
  });
}

function allowedMethods(res: { headers: Record<string, unknown> }): string[] {
  return String(res.headers["access-control-allow-methods"] ?? "")
    .split(",")
    .map((m) => m.trim().toUpperCase());
}

describe("CORS preflight from the web origin (B3)", () => {
  it("allows DELETE when the preflight asks for DELETE (E1)", async () => {
    for (const url of ["/cart/cart-1", "/favorites/p-001"]) {
      const res = await preflight(url, "DELETE");
      expect(res.headers["access-control-allow-origin"]).toBe(ORIGIN);
      expect(allowedMethods(res)).toContain("DELETE");
    }
  });

  it("still allows PUT when the preflight asks for PUT (E2)", async () => {
    const res = await preflight("/cart/cart-1", "PUT");
    expect(res.headers["access-control-allow-origin"]).toBe(ORIGIN);
    expect(allowedMethods(res)).toContain("PUT");
  });
});
