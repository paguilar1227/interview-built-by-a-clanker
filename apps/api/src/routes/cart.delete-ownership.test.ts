// B12: DELETE /cart/:itemId must only work for the item's owner (same rule as PUT).
// ENFORCE_AUTH is set before the app loads so request.user comes from a real JWT.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

vi.hoisted(() => {
  process.env.ENFORCE_AUTH = "true";
});

import Fastify, { type FastifyInstance } from "fastify";
import jwt from "@fastify/jwt";
import { cartRoutes } from "./cart.js";

let app: FastifyInstance;
let n = 0;

beforeAll(async () => {
  app = Fastify();
  await app.register(jwt, { secret: "b12-test-secret" });
  await app.register(cartRoutes);
  await app.ready();
});
afterAll(async () => {
  await app.close();
});

function shopper(name: string) {
  const id = `b12-${name}-${++n}`;
  const token = app.jwt.sign({ id, email: `${id}@example.com` });
  const call = (method: "GET" | "POST" | "DELETE", url: string, payload?: unknown) =>
    app.inject({ method, url, payload: payload as any, headers: { authorization: `Bearer ${token}` } });
  return { call };
}

describe("B12 cart DELETE ownership", () => {
  it("another user's DELETE gives 404 'Cart item not found' and Alice's cart keeps Compliance Carl (E1)", async () => {
    const alice = shopper("alice");
    const bob = shopper("bob");
    const item = (await alice.call("POST", "/cart", { personaId: "p-011", quantity: 1 })).json().items[0];
    expect(item.persona.name).toBe("Compliance Carl");

    const res = await bob.call("DELETE", `/cart/${item.id}`);
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: "Cart item not found" });

    const aliceCart = (await alice.call("GET", "/cart")).json();
    expect(aliceCart.items.map((i: { id: string }) => i.id)).toEqual([item.id]);
    expect(aliceCart.items[0].persona.name).toBe("Compliance Carl");
  });

  it("owner deleting her own item gets 200, an empty cart and total 0 (E2)", async () => {
    const alice = shopper("alice");
    const item = (await alice.call("POST", "/cart", { personaId: "p-004", quantity: 1 })).json().items[0];
    expect(item.persona.name).toBe("Pixel Perfect Priya");

    const res = await alice.call("DELETE", `/cart/${item.id}`);
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ items: [], total: 0 });
    expect((await alice.call("GET", "/cart")).json()).toEqual({ items: [], total: 0 });
  });

  it("deleting an unknown item id gives 404 (E3)", async () => {
    const anyone = shopper("anyone");
    const res = await anyone.call("DELETE", "/cart/cart-999999");
    expect(res.statusCode).toBe(404);
  });
});
