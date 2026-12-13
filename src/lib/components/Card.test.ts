import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";

import Card from "./Card.svelte";

function snippet(testId: string) {
  return createRawSnippet(() => ({
    render: () => `<span data-testid="${testId}">x</span>`,
  }));
}

const children = snippet("card-text");

describe("Card", () => {
  it("renders its children in the body", () => {
    const view = render(Card, { children });
    expect(
      view.getByTestId("card-body").contains(view.getByTestId("card-text")),
    ).toBe(true);
  });

  it("has no header or footer unless given them", () => {
    const view = render(Card, { children });
    expect(view.queryByTestId("card-header")).toBeNull();
    expect(view.queryByTestId("card-footer")).toBeNull();
  });

  it("renders the header and footer snippets in their parts", () => {
    const view = render(Card, {
      children,
      header: snippet("header-text"),
      footer: snippet("footer-text"),
    });
    expect(
      view.getByTestId("card-header").contains(view.getByTestId("header-text")),
    ).toBe(true);
    expect(
      view.getByTestId("card-footer").contains(view.getByTestId("footer-text")),
    ).toBe(true);
  });

  it("appends the caller's classes", () => {
    const view = render(Card, { children, class: "caller-class" });
    expect(view.getByTestId("card").classList.contains("caller-class")).toBe(
      true,
    );
  });

  it("uses the given test ID for its parts", () => {
    const view = render(Card, {
      children,
      header: snippet("header-text"),
      footer: snippet("footer-text"),
      testId: "summary",
    });
    expect(view.queryByTestId("summary")).not.toBeNull();
    expect(view.queryByTestId("summary-header")).not.toBeNull();
    expect(view.queryByTestId("summary-body")).not.toBeNull();
    expect(view.queryByTestId("summary-footer")).not.toBeNull();
  });
});
