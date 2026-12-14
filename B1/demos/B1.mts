import Fastify from "fastify";
import jwt from "@fastify/jwt";
import { pathToFileURL } from "node:url";
import { join } from "node:path";

const { authRoutes } = await import(pathToFileURL(join(process.cwd(), "apps/api/src/routes/auth.ts")).href);
const app = Fastify();
await app.register(jwt, { secret: "demo" });
await app.register(authRoutes);
await app.ready();
await app.inject({ method: "POST", url: "/auth/register", payload: { username: "alice", email: "alice@example.com", password: "secret12" } });
const res = await app.inject({ method: "POST", url: "/auth/login", payload: { email: "alice@example.com", password: "secret12" } });
console.log("status", res.statusCode);
const u = res.json().user;
console.log(`login user name=${u.username} id=${u.id}`);
await app.close();
