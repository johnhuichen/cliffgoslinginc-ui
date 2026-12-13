import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";

import Badge from "./Badge.svelte";

const children = createRawSnippet(() => ({
  render: () => `<span data-testid="badge-text">Beta</span>`,
}));

describe("Badge", () => {
  it("is neutral by default", () => {
    const view = render(Badge, { children });
    expect(view.getByTestId("badge").dataset.variant).toBe("neutral");
  });

  it.each(["neutral", "primary", "success", "warning", "danger"] as const)(
    "renders the %s variant",
    (variant) => {
      const view = render(Badge, { children, variant });
      expect(view.getByTestId("badge").dataset.variant).toBe(variant);
    },
  );

  it("renders its children", () => {
    const view = render(Badge, { children });
    expect(
      view.getByTestId("badge").contains(view.getByTestId("badge-text")),
    ).toBe(true);
  });

  it("appends the caller's classes", () => {
    const view = render(Badge, { children, class: "caller-class" });
    expect(view.getByTestId("badge").classList.contains("caller-class")).toBe(
      true,
    );
  });

  it("uses the given test ID", () => {
    const view = render(Badge, { children, testId: "status" });
    expect(view.queryByTestId("status")).not.toBeNull();
    expect(view.queryByTestId("badge")).toBeNull();
  });
});
