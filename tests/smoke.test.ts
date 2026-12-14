import { describe, it, expect } from "vitest";
import * as shared from "@acme/shared";

describe("harness smoke", () => {
  it("loads @acme/shared from source", () => {
    expect(Object.keys(shared).length).toBeGreaterThan(0);
  });
});
