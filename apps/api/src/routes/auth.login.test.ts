import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import Fastify, { type FastifyInstance } from "fastify";
import jwt from "@fastify/jwt";

// B1: login must return the same user shape as register: {id, username, email}.
describe("login response user (B1)", () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    vi.resetModules();
    const { authRoutes } = await import("./auth.js");
    app = Fastify();
    await app.register(jwt, { secret: "test-secret" });
    await app.register(authRoutes);
    await app.ready();
    const reg = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: { username: "alice", email: "alice@example.com", password: "secret12" },
    });
    expect(reg.statusCode).toBe(201);
  });

  afterEach(async () => {
    await app.close();
  });

  const login = (password: string) =>
    app.inject({ method: "POST", url: "/auth/login", payload: { email: "alice@example.com", password } });

  it("right password returns 200 with user {id, username, email} (E1)", async () => {
    const res = await login("secret12");
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(typeof body.token).toBe("string");
    expect(body.user).toEqual({
      id: expect.any(String),
      username: "alice",
      email: "alice@example.com",
    });
  });

  it("wrong password returns 401 'Invalid email or password' (E2)", async () => {
    const res = await login("wrongpass1");
    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: "Invalid email or password" });
  });
});
