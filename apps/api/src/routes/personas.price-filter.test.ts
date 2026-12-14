// B11: the price filters on GET /personas. minPrice keeps personas priced >= it
// (inclusive), maxPrice keeps those priced <= it (inclusive).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import Fastify, { type FastifyInstance } from "fastify";
import { personaRoutes } from "./personas.js";

let app: FastifyInstance;

beforeAll(async () => {
  app = Fastify();
  await app.register(personaRoutes);
  await app.ready();
});
afterAll(async () => {
  await app.close();
});

async function namesFor(qs: string): Promise<string[]> {
  const res = await app.inject({ method: "GET", url: `/personas${qs}` });
  expect(res.statusCode).toBe(200);
  return (res.json() as Array<{ name: string }>).map((p) => p.name).sort();
}

describe("persona price filters (B11)", () => {
  it("minimum of $70 shows only the four personas priced $70 or more (E1)", async () => {
    expect(await namesFor("?minPrice=70")).toEqual(
      ["Zero-Day Zara", "Terraform Tina", "Compliance Carl", "Migrator Max"].sort(),
    );
  });

  it("a minimum equal to a price keeps that persona, and only him (E2)", async () => {
    expect(await namesFor("?minPrice=99.99")).toEqual(["Compliance Carl"]);
  });

  it("minimum $50 with maximum $60 shows only the four priced $54.99 or $59.99 (E3)", async () => {
    expect(await namesFor("?minPrice=50&maxPrice=60")).toEqual(
      ["Pipeline Pete", "Pixel Perfect Priya", "Debug Duchess Dana", "Test Pilot Theo"].sort(),
    );
  });

  it("a maximum of $44.99 alone shows the three priced $44.99 or below (E4)", async () => {
    expect(await namesFor("?maxPrice=44.99")).toEqual(
      ["Scope Creep Sam", "A11y Alex", "Onboard Olivia"].sort(),
    );
  });
});
