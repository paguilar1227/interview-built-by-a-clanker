import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createRouter, createMemoryHistory } from "@tanstack/react-router";
import { AuthProvider } from "~/lib/auth";
import { queryClient } from "~/lib/queryClient";
import { routeTree } from "./routeTree.gen";

const persona = (price: number) => ({
  id: "p1", name: "Ada Coder", tagline: "Writes code", description: "Desc", avatarUrl: "http://x/a.png",
  specialty: "Engineering", capabilities: ["a", "b"], price, rating: 4.5, reviewCount: 10, tier: "Pro",
});

function stubApi(price: number) {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    const body = url.includes("/personas") ? [persona(price)] : url.endsWith("/cart") ? { items: [], total: 0 } : {};
    return { ok: true, status: 200, json: async () => body } as Response;
  }));
}

async function mountBrowse(price: number) {
  stubApi(price);
  const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: ["/"] }) });
  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
  );
  await screen.findByText("Ada Coder");
}

function cardPriceText(): string {
  const card = screen.getByText("Ada Coder").closest("a") as HTMLElement;
  const priceEl = Array.from(card.querySelectorAll("p")).find((p) => /\$/.test(p.textContent ?? ""));
  return (priceEl?.textContent ?? "").trim();
}

beforeEach(() => { localStorage.clear(); queryClient.clear(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("B17 persona card price", () => {
  it("shows $49.99/mo for a persona priced 49.99 (E1)", async () => {
    await mountBrowse(49.99);
    expect(screen.getByText("$49.99")).toBeInTheDocument();
    expect(cardPriceText()).toBe("$49.99/mo");
  });

  it("shows $100.00/mo for a persona priced 100 (E2)", async () => {
    await mountBrowse(100);
    expect(screen.getByText("$100.00")).toBeInTheDocument();
    expect(cardPriceText()).toBe("$100.00/mo");
  });

  it("shows $34.50/mo for a persona priced 34.5 (E3)", async () => {
    await mountBrowse(34.5);
    expect(screen.getByText("$34.50")).toBeInTheDocument();
    expect(cardPriceText()).toBe("$34.50/mo");
  });
});
