import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";

import IconButton from "./IconButton.svelte";

function renderIconButton(props: Record<string, unknown> = {}) {
  const view = render(IconButton, {
    icon: "fa-copy",
    "aria-label": "Copy link",
    ...props,
  });
  return { view, element: view.getByTestId("icon-button") };
}

describe("IconButton", () => {
  it("is labelled by its aria-label", () => {
    const { element } = renderIconButton();
    expect(element.getAttribute("aria-label")).toBe("Copy link");
  });

  it("doesn't submit a surrounding form by default", () => {
    const { element } = renderIconButton();
    expect(element.getAttribute("type")).toBe("button");
  });

  it("runs its click handler", async () => {
    const onclick = vi.fn();
    const { element } = renderIconButton({ onclick });
    await fireEvent.click(element);
    expect(onclick).toHaveBeenCalledOnce();
  });

  it("doesn't run its click handler when disabled", async () => {
    const onclick = vi.fn();
    const { element } = renderIconButton({ onclick, disabled: true });
    await fireEvent.click(element);
    expect(onclick).not.toHaveBeenCalled();
  });

  it("uses the given test ID", () => {
    const view = render(IconButton, {
      icon: "fa-copy",
      "aria-label": "Copy link",
      testId: "copy",
    });
    expect(view.queryByTestId("copy")).not.toBeNull();
    expect(view.queryByTestId("icon-button")).toBeNull();
  });
});
