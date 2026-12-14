// B13: a successful checkout empties the buyer's cart (and only theirs); a second checkout is refused.
// ENFORCE_AUTH is set before the app loads so request.user comes from a real JWT.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

vi.hoisted(() => {
  process.env.ENFORCE_AUTH = "true";
});

import Fastify, { type FastifyInstance } from "fastify";
import jwt from "@fastify/jwt";
import { db } from "../db.js";
import { cartRoutes } from "./cart.js";
import { checkoutRoutes } from "./checkout.js";

let app: FastifyInstance;
let n = 0;

beforeAll(async () => {
  app = Fastify();
  await app.register(jwt, { secret: "b13-test-secret" });
  await app.register(cartRoutes);
  await app.register(checkoutRoutes);
  await app.ready();
});
afterAll(async () => {
  await app.close();
});

function shopper(name: string) {
  const id = `b13-${name}-${++n}`;
  const token = app.jwt.sign({ id, email: `${id}@example.com` });
  const call = (method: "GET" | "POST", url: string, payload?: unknown) =>
    app.inject({ method, url, payload: payload as any, headers: { authorization: `Bearer ${token}` } });
  return { id, call };
}

const buyer = { name: "Alice Buyer", email: "alice@example.com" };

describe("B13 checkout clears the cart", () => {
  it("201 order for 2 x Query Quinn totalling 139.98, then the cart is empty with total 0 (E1)", async () => {
    const alice = shopper("alice");
    await alice.call("POST", "/cart", { personaId: "p-005", quantity: 2 });

    const res = await alice.call("POST", "/checkout", buyer);
    expect(res.statusCode).toBe(201);
    const order = res.json();
    expect(order.items).toHaveLength(1);
    expect(order.items[0].persona.name).toBe("Query Quinn");
    expect(order.items[0].quantity).toBe(2);
    expect(order.total).toBe(139.98);

    const cart = (await alice.call("GET", "/cart")).json();
    expect(cart).toEqual({ items: [], total: 0 });
  });

  it("a second checkout gets 400 'Cart is empty' and no second order is created (E2)", async () => {
    const alice = shopper("alice");
    await alice.call("POST", "/cart", { personaId: "p-005", quantity: 2 });
    expect((await alice.call("POST", "/checkout", buyer)).statusCode).toBe(201);
    expect(db.orders.getByUserId(alice.id)).toHaveLength(1);

    const again = await alice.call("POST", "/checkout", buyer);
    expect(again.statusCode).toBe(400);
    expect(again.json()).toEqual({ error: "Cart is empty" });
    expect(db.orders.getByUserId(alice.id)).toHaveLength(1);
  });

  it("Alice's checkout leaves Bob's cart holding 2 x A11y Alex (E3)", async () => {
    const alice = shopper("alice");
    const bob = shopper("bob");
    await alice.call("POST", "/cart", { personaId: "p-002", quantity: 1 });
    await bob.call("POST", "/cart", { personaId: "p-009", quantity: 2 });

    expect((await alice.call("POST", "/checkout", buyer)).statusCode).toBe(201);

    const bobCart = (await bob.call("GET", "/cart")).json();
    expect(bobCart.items).toHaveLength(1);
    expect(bobCart.items[0].persona.name).toBe("A11y Alex");
    expect(bobCart.items[0].quantity).toBe(2);
  });
});
