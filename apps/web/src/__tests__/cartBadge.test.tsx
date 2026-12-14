import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createRouter, createMemoryHistory } from "@tanstack/react-router";
import { AuthProvider } from "~/lib/auth";
import { queryClient } from "~/lib/queryClient";
import { routeTree } from "../routeTree.gen";

const mkPersona = (id: string, name: string, price: number) => ({
  id, name, tagline: `${name} tagline`, description: "d", price, avatarUrl: "http://a/x.png",
  tier: "Pro", specialty: "Security", category: "Security", capabilities: ["a"], rating: 4, reviewCount: 3,
});
const personas: Record<string, ReturnType<typeof mkPersona>> = {
  "p-001": mkPersona("p-001", "Sentinel", 10),
  "p-002": mkPersona("p-002", "Warden", 5),
};
const user = { id: "u1", username: "ann", email: "ann@x.co" };

type Line = { id: string; personaId: string; quantity: number };
// server-side cart, mutated by the fake API like the real one would
let cart: Line[];

const cartBody = () => {
  const items = cart.map((l) => ({ ...l, persona: personas[l.personaId] }));
  return { items, total: items.reduce((s, i) => s + i.persona.price * i.quantity, 0) };
};

function stubApi() {
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit = {}) => {
    const path = new URL(url).pathname;
    const method = init.method ?? "GET";
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    const json = (b: unknown, status = 200) =>
      ({ ok: status < 400, status, json: async () => b }) as Response;

    if (path === "/auth/me") return json(user);
    if (path === "/cart" && method === "GET") return json(cartBody());
    if (path.startsWith("/cart/") && method === "PUT") {
      const line = cart.find((l) => l.id === path.slice("/cart/".length))!;
      line.quantity = body.quantity;
      return json(cartBody());
    }
    if (path.startsWith("/cart/") && method === "DELETE") {
      cart = cart.filter((l) => l.id !== path.slice("/cart/".length));
      return json(cartBody());
    }
    if (path === "/checkout" && method === "POST") {
      const b = cartBody();
      cart = [];
      return json({
        id: "order-1", userId: user.id, items: b.items, total: b.total,
        customerName: body.name, customerEmail: body.email, createdAt: new Date().toISOString(),
      }, 201);
    }
    return json({ error: `unmocked ${method} ${path}` }, 500);
  }));
}

function openApp(initial: string) {
  localStorage.setItem("auth_token", "tok");
  const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: [initial] }) });
  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
  );
  return router;
}

// The header cart link is the only link whose accessible name is just a number.
const badge = () => screen.queryByRole("link", { name: /^\d+$/ });

beforeEach(() => { localStorage.clear(); queryClient.clear(); cart = []; stubApi(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("header cart badge stays in step with the cart (B9)", () => {
  it("clicking + on Sentinel moves the badge from 3 to 4 without a reload (E1)", async () => {
    cart = [
      { id: "c1", personaId: "p-001", quantity: 1 },
      { id: "c2", personaId: "p-002", quantity: 2 },
    ];
    openApp("/cart");
    await screen.findByText("Your Cart");
    await waitFor(() => expect(badge()).toHaveTextContent("3"));

    // Sentinel is the first line, so its + is the first + button.
    await userEvent.click(screen.getAllByRole("button", { name: "+" })[0]);

    // the cart page itself refreshes...
    await waitFor(() => expect(screen.getByText("Sentinel x2")).toBeInTheDocument());
    // ...and so must the badge
    await waitFor(() => expect(badge()).toHaveTextContent("4"));
  });

  it("removing the only line of quantity 2 makes the badge disappear (E2)", async () => {
    cart = [{ id: "c1", personaId: "p-001", quantity: 2 }];
    openApp("/cart");
    await screen.findByText("Your Cart");
    await waitFor(() => expect(badge()).toHaveTextContent("2"));

    await userEvent.click(screen.getByRole("button", { name: "Remove" }));

    await screen.findByText("Your cart is empty");
    await waitFor(() => expect(badge()).toBeNull());
  });

  it("a successful checkout makes the badge disappear (E3)", async () => {
    cart = [{ id: "c1", personaId: "p-001", quantity: 2 }];
    openApp("/checkout");
    await waitFor(() => expect(badge()).toHaveTextContent("2"));

    await userEvent.type(await screen.findByLabelText("Full Name"), "Ann Lee");
    await userEvent.type(screen.getByLabelText("Email"), "ann@x.co");
    await userEvent.click(screen.getByRole("button", { name: "Place Order" }));

    await screen.findByText("Order Confirmed!");
    await waitFor(() => expect(badge()).toBeNull());
  });
});
