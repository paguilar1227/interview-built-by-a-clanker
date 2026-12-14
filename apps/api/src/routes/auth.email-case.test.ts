import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import Fastify, { type FastifyInstance } from "fastify";
import jwt from "@fastify/jwt";

// B6: emails are case-insensitive at register and at login.
describe("email letter case (B6)", () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    vi.resetModules();
    const { authRoutes } = await import("./auth.js");
    app = Fastify();
    await app.register(jwt, { secret: "test-secret" });
    await app.register(authRoutes);
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  const register = (username: string, email: string, password = "hunter22") =>
    app.inject({ method: "POST", url: "/auth/register", payload: { username, email, password } });

  const login = (email: string, password: string) =>
    app.inject({ method: "POST", url: "/auth/login", payload: { email, password } });

  it("registering the same email in another letter case is refused with 409 (E1)", async () => {
    expect((await register("alice", "alice@x.com")).statusCode).toBe(201);
    const res = await register("alice2", "ALICE@x.com");
    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: "Email already registered" });
  });

  it("login with the email in lowercase succeeds and returns the lowercase email (E2)", async () => {
    expect((await register("alice", "Alice@Example.com")).statusCode).toBe(201);
    const res = await login("alice@example.com", "hunter22");
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(typeof body.token).toBe("string");
    expect(body.user.email).toBe("alice@example.com");
  });

  it("wrong password with a different-case email is 401 'Invalid email or password' (E3)", async () => {
    expect((await register("alice", "Alice@Example.com")).statusCode).toBe(201);
    const res = await login("ALICE@EXAMPLE.COM", "wrongpass1");
    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: "Invalid email or password" });
  });

  it("login for an unknown email in mixed case is 401 (E4)", async () => {
    const res = await login("Bob@Example.com", "hunter22");
    expect(res.statusCode).toBe(401);
  });
});
