process.env.ENFORCE_AUTH = "true";
const root = process.cwd();
const { default: Fastify } = await import("fastify");
const { default: jwt } = await import("@fastify/jwt");
const { cartRoutes } = await import(root + "/apps/api/src/routes/cart.ts");
const { checkoutRoutes } = await import(root + "/apps/api/src/routes/checkout.ts");

const app = Fastify();
await app.register(jwt, { secret: "demo" });
await app.register(cartRoutes);
await app.register(checkoutRoutes);
await app.ready();
const token = app.jwt.sign({ id: "demo-alice", email: "alice@example.com" });
const call = (method: "GET" | "POST", url: string, payload?: unknown) =>
  app.inject({ method, url, payload: payload as any, headers: { authorization: `Bearer ${token}` } });

await call("POST", "/cart", { personaId: "p-005", quantity: 2 });
const body = { name: "Alice Buyer", email: "alice@example.com" };
const first = await call("POST", "/checkout", body);
console.log(`first checkout: status ${first.statusCode}`);
const cart = (await call("GET", "/cart")).json();
console.log(`cart after checkout: ${cart.items.length} item(s)`);
const second = await call("POST", "/checkout", body);
console.log(`second checkout: status ${second.statusCode}`);
await app.close();
