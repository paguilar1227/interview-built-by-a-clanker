import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createRouter, createMemoryHistory } from "@tanstack/react-router";
import { AuthProvider } from "~/lib/auth";
import { queryClient } from "~/lib/queryClient";
import { routeTree } from "./routeTree.gen";

const persona = (o: Record<string, unknown>) => ({
  description: "Desc", avatarUrl: "http://x/a.png", capabilities: ["a", "b"],
  price: 49.99, rating: 4.5, reviewCount: 10, tier: "Pro", ...o,
});
const ALL = [
  persona({ id: "p1", name: "Ada Engineer", tagline: "Writes code", specialty: "Engineering" }),
  persona({ id: "p2", name: "Sam Sentinel", tagline: "Guards systems", specialty: "Security" }),
  persona({ id: "p3", name: "Dana Pipeline", tagline: "Moves data", specialty: "Data" }),
];

let calls: string[];

// A fake API that filters the way the real one does, so the list on screen
// reflects whatever query string the browse page actually sent.
function stubApi() {
  calls = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    calls.push(url);
    let body: unknown = {};
    if (url.includes("/personas")) {
      const params = new URL(url).searchParams;
      const q = params.get("q")?.toLowerCase();
      const specialty = params.get("specialty");
      body = ALL.filter((p) =>
        (!specialty || p.specialty === specialty) &&
        (!q || `${p.name} ${p.tagline} ${p.specialty}`.toLowerCase().includes(q)),
      );
    } else if (url.endsWith("/cart")) {
      body = { items: [], total: 0 };
    }
    return { ok: true, status: 200, json: async () => body } as Response;
  }));
}

const personaPaths = () => calls.filter((u) => u.includes("/personas")).map((u) => u.replace("http://localhost:3001", ""));

async function mountBrowse(path: string) {
  stubApi();
  const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: [path] }) });
  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
  );
  return router;
}

const click = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const NAMES = ALL.map((p) => p.name);
// true when exactly these personas are on screen
const listIs = (names: string[]) =>
  NAMES.filter((n) => screen.queryByText(n) !== null).sort().join("|") === [...names].sort().join("|");

beforeEach(() => { localStorage.clear(); queryClient.clear(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("B16 browse page refetches for the current search and filters", () => {
  it("clicking Security requests /personas?specialty=Security and lists its result (E1)", async () => {
    await mountBrowse("/");
    await screen.findByText("Ada Engineer");
    expect(listIs(NAMES)).toBe(true);

    await click("Security");

    await waitFor(() => expect(personaPaths().includes("/personas?specialty=Security")).toBe(true));
    await waitFor(() => expect(listIs(["Sam Sentinel"])).toBe(true));
  });

  it("changing the search from 'sec' to 'data' requests /personas?q=data (E2)", async () => {
    await mountBrowse("/?q=sec");
    await screen.findByText("Sam Sentinel");
    expect(personaPaths()).toContain("/personas?q=sec");
    expect(listIs(["Sam Sentinel"])).toBe(true);

    const input = screen.getByPlaceholderText(/Search personas/);
    await userEvent.clear(input);
    await userEvent.type(input, "data");

    await waitFor(() => expect(personaPaths().includes("/personas?q=data")).toBe(true), { timeout: 3000 });
    await waitFor(() => expect(listIs(["Dana Pipeline"])).toBe(true), { timeout: 3000 });
  });

  it("clicking an active Security filter again requests no specialty and returns the full list (E3)", async () => {
    await mountBrowse("/?specialty=Security");
    await screen.findByText("Sam Sentinel");
    expect(listIs(["Sam Sentinel"])).toBe(true);
    const before = personaPaths().length;

    await click("Security");

    await waitFor(() => expect(personaPaths().slice(before).includes("/personas")).toBe(true));
    await waitFor(() => expect(listIs(NAMES)).toBe(true));
  });

  it("returning to a filter that was removed shows that filter's list, not an older one (E4)", async () => {
    await mountBrowse("/");
    await screen.findByText("Ada Engineer");

    await click("Security");
    await waitFor(() => expect(listIs(["Sam Sentinel"])).toBe(true));

    await click("Security"); // remove the filter
    await waitFor(() => expect(listIs(NAMES)).toBe(true));

    await click("Security"); // back to the same filter
    await waitFor(() => expect(listIs(["Sam Sentinel"])).toBe(true));
  });
});
