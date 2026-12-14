import { describe, it, expect, vi } from "vitest";
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  createMemoryHistory,
} from "@tanstack/react-router";
import { CartItem } from "./CartItem";

const persona: any = {
  id: "p1",
  name: "Sentinel",
  tagline: "Guards things",
  price: 19.99,
  avatarUrl: "http://a/x.png",
  tier: "Pro",
  capabilities: [],
  rating: 4,
  reviewCount: 1,
  category: "Security",
};

// Stands in for the cart page: it applies a requested quantity to the line,
// the way a successful server update would, so the line re-renders with it.
function Line({ initial, onUpdateQuantity }: { initial: number; onUpdateQuantity: (q: number) => void }) {
  const [quantity, setQuantity] = useState(initial);
  const item: any = { id: "c1", personaId: "p1", persona, quantity };
  return (
    <CartItem
      item={item}
      onUpdateQuantity={(q) => {
        onUpdateQuantity(q);
        setQuantity(q);
      }}
      onRemove={() => {}}
    />
  );
}

async function mount(quantity: number) {
  const onUpdateQuantity = vi.fn();
  const root = createRootRoute();
  const idx = createRoute({
    getParentRoute: () => root,
    path: "/",
    component: () => <Line initial={quantity} onUpdateQuantity={onUpdateQuantity} />,
  });
  const pr = createRoute({ getParentRoute: () => root, path: "/personas/$personaId", component: () => null });
  const router = createRouter({
    routeTree: root.addChildren([idx, pr]),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  render(<RouterProvider router={router as any} />);
  await screen.findByText("Sentinel", { selector: "a" });
  return { onUpdateQuantity };
}

describe("CartItem minus button (B8)", () => {
  it("at quantity 1 minus is disabled and clicking it sends no update (E1)", async () => {
    const { onUpdateQuantity } = await mount(1);
    const minus = screen.getByRole("button", { name: "-" });
    expect(minus).toBeDisabled();
    await userEvent.click(minus);
    expect(onUpdateQuantity).not.toHaveBeenCalled();
  });

  it("at quantity 3 minus requests quantity 2 (E2)", async () => {
    const { onUpdateQuantity } = await mount(3);
    const minus = screen.getByRole("button", { name: "-" });
    expect(minus).toBeEnabled();
    await userEvent.click(minus);
    expect(onUpdateQuantity).toHaveBeenCalledTimes(1);
    expect(onUpdateQuantity).toHaveBeenCalledWith(2);
  });

  it("at quantity 2 minus requests quantity 1, then the button is disabled (E3)", async () => {
    const { onUpdateQuantity } = await mount(2);
    const minus = screen.getByRole("button", { name: "-" });
    expect(minus).toBeEnabled();
    await userEvent.click(minus);
    expect(onUpdateQuantity).toHaveBeenCalledTimes(1);
    expect(onUpdateQuantity).toHaveBeenCalledWith(1);
    // the line is now rerendered at quantity 1
    expect(await screen.findByText("1", { selector: "span" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "-" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "-" }));
    expect(onUpdateQuantity).toHaveBeenCalledTimes(1);
  });
});
