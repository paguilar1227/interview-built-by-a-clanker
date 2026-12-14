import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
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

let calls: { url: string; method: string }[];

function stubApi() {
  calls = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit = {}) => {
    calls.push({ url, method: init.method ?? "GET" });
    let body: unknown = {};
    if (url.endsWith("/auth/me")) body = user;
    else if (url.endsWith("/favorites")) body = { favorites: [] };
    else if (url.endsWith("/personas/p1")) body = persona;
    else if (url.endsWith("/cart")) body = { items: [], total: 0 };
    return { ok: true, status: 200, json: async () => body } as Response;
  }));
}

function openPersonaPage(opts: { signedIn: boolean }) {
  if (opts.signedIn) localStorage.setItem("auth_token", "tok");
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

beforeEach(() => { localStorage.clear(); queryClient.clear(); stubApi(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("persona detail page favorites request", () => {
  it("signed out: no /favorites request and the sign-in prompt shows (E1)", async () => {
    openPersonaPage({ signedIn: false });
    expect(await screen.findByText("$49.99")).toBeInTheDocument();
    expect(await screen.findByText(/to add to cart or save as favorite/)).toBeInTheDocument();
    // let any pending queries fire before asserting nothing was requested
    await new Promise((r) => setTimeout(r, 100));
    expect(calls.some((c) => c.url.includes("/favorites"))).toBe(false);
  });

  it("signed in: GET /favorites is requested once (E2)", async () => {
    openPersonaPage({ signedIn: true });
    await screen.findByText("Add to Cart");
    await waitFor(() => expect(favoritesGets().length).toBeGreaterThanOrEqual(1));
    await new Promise((r) => setTimeout(r, 100));
    expect(favoritesGets()).toHaveLength(1);
  });
});
