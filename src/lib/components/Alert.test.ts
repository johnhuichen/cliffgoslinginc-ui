import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";

import Alert from "./Alert.svelte";

const children = createRawSnippet(() => ({
  render: () => `<span data-testid="alert-text">Saved</span>`,
}));

describe("Alert", () => {
  it("is an info alert by default", () => {
    const view = render(Alert, { children });
    expect(view.getByTestId("alert").dataset.variant).toBe("info");
  });

  it.each([
    ["info", "status"],
    ["success", "status"],
    ["warning", "status"],
    ["danger", "alert"],
  ] as const)("renders the %s variant with role %s", (variant, role) => {
    const view = render(Alert, { children, variant });
    const element = view.getByTestId("alert");
    expect(element.dataset.variant).toBe(variant);
    expect(element.getAttribute("role")).toBe(role);
  });

  it("renders its children", () => {
    const view = render(Alert, { children });
    expect(
      view.getByTestId("alert").contains(view.getByTestId("alert-text")),
    ).toBe(true);
  });

  it("shows a title only when given one", async () => {
    const view = render(Alert, { children });
    expect(view.queryByTestId("alert-title")).toBeNull();
    await view.rerender({ title: "Heads up" });
    expect(view.queryByTestId("alert-title")).not.toBeNull();
  });

  it("has no dismiss button without ondismiss", () => {
    const view = render(Alert, { children });
    expect(view.queryByTestId("alert-dismiss")).toBeNull();
  });

  it("calls ondismiss from its dismiss button", async () => {
    const ondismiss = vi.fn();
    const view = render(Alert, { children, ondismiss });
    await fireEvent.click(view.getByTestId("alert-dismiss"));
    expect(ondismiss).toHaveBeenCalledOnce();
  });

  it("appends the caller's classes", () => {
    const view = render(Alert, { children, class: "caller-class" });
    expect(view.getByTestId("alert").classList.contains("caller-class")).toBe(
      true,
    );
  });

  it("uses the given test ID for its parts", () => {
    const view = render(Alert, {
      children,
      title: "Heads up",
      ondismiss: () => {},
      testId: "notice",
    });
    expect(view.queryByTestId("notice")).not.toBeNull();
    expect(view.queryByTestId("notice-title")).not.toBeNull();
    expect(view.queryByTestId("notice-dismiss")).not.toBeNull();
  });
});
