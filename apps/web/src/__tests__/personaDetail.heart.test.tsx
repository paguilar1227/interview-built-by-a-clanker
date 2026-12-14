import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createRouter, createMemoryHistory } from "@tanstack/react-router";
import { AuthProvider } from "~/lib/auth";
import { queryClient } from "~/lib/queryClient";
import { routeTree } from "../routeTree.gen";

const persona = {
  id: "p1", name: "Ada Coder", tagline: "Writes code", description: "Desc", avatarUrl: "http://x/a.png",
  specialty: "Engineering", capabilities: ["a", "b"], price: 49.99, rating: 4.5, reviewCount: 10, tier: "Pro",
};
const user = { id: "u1", username: "pablo", email: "p@x.io" };

type Call = { url: string; method: string; body?: string };
let calls: Call[];
// server-side favorites state, mutated by the stubbed API like the real one would
let favoriteIds: string[];

function stubApi() {
  calls = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit = {}) => {
    const method = init.method ?? "GET";
    calls.push({ url, method, body: init.body as string | undefined });
    const json = (body: unknown, status = 200) =>
      ({ ok: status < 400, status, json: async () => body }) as Response;

    if (url.endsWith("/auth/me")) return json(user);
    if (url.endsWith("/personas/p1")) return json(persona);
    if (url.endsWith("/cart")) return json({ items: [], total: 0 });
    if (url.endsWith("/favorites") && method === "GET") {
      return json({ favorites: favoriteIds.map((id) => ({ ...persona, id })) });
    }
    if (url.endsWith("/favorites") && method === "POST") {
      const { personaId } = JSON.parse(String(init.body));
      if (!favoriteIds.includes(personaId)) favoriteIds.push(personaId);
      return json({ ok: true }, 201);
    }
    const del = url.match(/\/favorites\/([^/]+)$/);
    if (del && method === "DELETE") {
      if (!favoriteIds.includes(del[1])) return json({ error: "Not found" }, 404);
      favoriteIds = favoriteIds.filter((id) => id !== del[1]);
      return json({ ok: true });
    }
    return json({});
  }));
}

function openPersonaPage() {
  localStorage.setItem("auth_token", "tok");
  const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: ["/personas/p1"] }) });
  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
  );
}

const favoritesGets = () => calls.filter((c) => c.url.endsWith("/favorites") && c.method === "GET");
const favoriteWrites = () => calls.filter((c) => c.url.includes("/favorites") && c.method !== "GET");

// The heart is the only icon-only button next to "Add to Cart".
const heartButton = () => screen.getAllByRole("button").find((b) => b.textContent === "")!;
const heartIcon = () => heartButton().querySelector("svg")!;
const isFilled = () => heartIcon().getAttribute("fill") === "currentColor";

// Wait until the page is signed in, loaded, and the favorites list has been fetched.
async function pageReady() {
  await screen.findByText("Add to Cart");
  await waitFor(() => expect(favoritesGets().length).toBeGreaterThanOrEqual(1));
  await new Promise((r) => setTimeout(r, 50));
}

beforeEach(() => { localStorage.clear(); queryClient.clear(); favoriteIds = []; stubApi(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("persona detail heart", () => {
  it("not a favorite: clicking the heart sends POST /favorites {personaId} (E1)", async () => {
    favoriteIds = [];
    openPersonaPage();
    await pageReady();
    expect(isFilled()).toBe(false);

    await userEvent.click(heartButton());
    await waitFor(() => expect(favoriteWrites().length).toBeGreaterThanOrEqual(1));
    await new Promise((r) => setTimeout(r, 50));

    const writes = favoriteWrites();
    expect(writes).toHaveLength(1);
    expect(writes[0].method).toBe("POST");
    expect(writes[0].url.endsWith("/favorites")).toBe(true);
    expect(JSON.parse(writes[0].body!)).toEqual({ personaId: "p1" });
  });

  it("already a favorite: clicking the heart sends DELETE /favorites/p1 (E2)", async () => {
    favoriteIds = ["p1"];
    openPersonaPage();
    await pageReady();
    expect(isFilled()).toBe(true);

    await userEvent.click(heartButton());
    await waitFor(() => expect(favoriteWrites().length).toBeGreaterThanOrEqual(1));
    await new Promise((r) => setTimeout(r, 50));

    const writes = favoriteWrites();
    expect(writes).toHaveLength(1);
    expect(writes[0].method).toBe("DELETE");
    expect(writes[0].url.endsWith("/favorites/p1")).toBe(true);
  });

  it("after favoriting succeeds the list reloads and the heart is filled (E3)", async () => {
    favoriteIds = [];
    openPersonaPage();
    await pageReady();
    const getsBefore = favoritesGets().length;
    expect(isFilled()).toBe(false);

    await userEvent.click(heartButton());

    await waitFor(() => expect(favoritesGets().length).toBeGreaterThan(getsBefore));
    await waitFor(() => expect(isFilled()).toBe(true));
  });

  it("after unfavoriting succeeds the list reloads and the heart is empty (E3)", async () => {
    favoriteIds = ["p1"];
    openPersonaPage();
    await pageReady();
    const getsBefore = favoritesGets().length;
    expect(isFilled()).toBe(true);

    await userEvent.click(heartButton());

    await waitFor(() => expect(favoritesGets().length).toBeGreaterThan(getsBefore));
    await waitFor(() => expect(isFilled()).toBe(false));
  });
});
