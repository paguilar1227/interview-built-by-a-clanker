import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider, useAuth } from "./auth";

const user = { id: "user-1", username: "ann", email: "ann@x.co" };

function Harness() {
  const a = useAuth();
  return (
    <div>
      <span data-testid="state">
        {a.isLoading ? "loading" : a.user ? `user:${a.user.username}` : "anon"}
      </span>
      <button onClick={() => a.login({ token: "T1", user })}>Sign in</button>
      <button onClick={() => a.logout()}>Sign out</button>
    </div>
  );
}

const mount = () =>
  render(
    <AuthProvider>
      <Harness />
    </AuthProvider>,
  );

const meCalls = (f: ReturnType<typeof vi.fn>) =>
  f.mock.calls.filter((c) => String(c[0]).endsWith("/auth/me"));

describe("sign out clears the stored session (B7)", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("sign out shows signed-out state and removes auth_token (E1)", async () => {
    localStorage.setItem("auth_token", "T1");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(user))),
    );
    mount();
    await waitFor(() =>
      expect(screen.getByTestId("state")).toHaveTextContent("user:ann"),
    );
    expect(localStorage.getItem("auth_token")).toBe("T1");

    await userEvent.click(screen.getByText("Sign out"));

    expect(screen.getByTestId("state")).toHaveTextContent("anon");
    expect(localStorage.getItem("auth_token")).toBeNull();
  });

  it("after sign out, a reload makes no /auth/me request and stays signed out (E2)", async () => {
    localStorage.setItem("auth_token", "T1");
    const f = vi.fn(async () => new Response(JSON.stringify(user)));
    vi.stubGlobal("fetch", f);
    const first = mount();
    await waitFor(() =>
      expect(screen.getByTestId("state")).toHaveTextContent("user:ann"),
    );
    await userEvent.click(screen.getByText("Sign out"));

    // "reload": drop the whole app and mount a fresh one on the same storage
    first.unmount();
    f.mockClear();
    mount();

    await waitFor(() =>
      expect(screen.getByTestId("state")).toHaveTextContent("anon"),
    );
    expect(meCalls(f)).toHaveLength(0);
    expect(screen.getByTestId("state")).toHaveTextContent("anon");
  });

  it("a stored token the server rejects with 401 is removed on load (E3)", async () => {
    localStorage.setItem("auth_token", "EXPIRED");
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
          }),
      ),
    );
    mount();
    await waitFor(() =>
      expect(screen.getByTestId("state")).toHaveTextContent("anon"),
    );
    expect(localStorage.getItem("auth_token")).toBeNull();
  });
});
