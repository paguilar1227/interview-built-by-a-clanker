// B6 demo: register Alice@Example.com, then log in and register again in other letter cases.
import path from "node:path";
import Fastify from "fastify";
import jwt from "@fastify/jwt";

const root = process.cwd();
const { authRoutes } = await import(path.join(root, "apps/api/src/routes/auth.ts"));
const app = Fastify();
await app.register(jwt, { secret: "demo" });
await app.register(authRoutes);
await app.ready();

const post = async (url: string, payload: object) => {
  const r = await app.inject({ method: "POST", url, payload });
  return { status: r.statusCode, body: r.json() };
};

const reg = await post("/auth/register", { username: "alice", email: "Alice@Example.com", password: "hunter22" });
console.log("register Alice@Example.com ->", reg.status, "email stored:", reg.body.user?.email);
const dup = await post("/auth/register", { username: "alice2", email: "ALICE@example.com", password: "hunter22" });
console.log("register ALICE@example.com (duplicate by case) -> status", dup.status);
const login = await post("/auth/login", { email: "alice@example.com", password: "hunter22" });
console.log("login alice@example.com -> status", login.status, "email:", login.body.user?.email);
await app.close();
