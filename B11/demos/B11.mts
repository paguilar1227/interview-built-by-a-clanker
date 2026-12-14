import Fastify from "fastify";
import { pathToFileURL } from "node:url";
import { join } from "node:path";

const { personaRoutes } = await import(pathToFileURL(join(process.cwd(), "apps/api/src/routes/personas.ts")).href);
const app = Fastify();
await app.register(personaRoutes);
await app.ready();
const res = await app.inject({ method: "GET", url: "/personas?minPrice=70" });
const list = res.json() as Array<{ name: string; price: number }>;
console.log(`GET /personas?minPrice=70 -> ${list.length} personas`);
const below = list.filter((p) => p.price < 70);
console.log(below.length ? `below the minimum: ${below.length} shown, e.g. ${below[0].name} $${below[0].price}` : "all shown are $70 or more");
await app.close();
