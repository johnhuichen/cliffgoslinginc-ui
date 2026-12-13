import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";

import Button from "./Button.svelte";

const children = createRawSnippet(() => ({
  render: () => `<span data-testid="button-label">Label</span>`,
}));

function renderButton(props: Record<string, unknown> = {}) {
  const view = render(Button, { children, ...props });
  return { view, element: view.getByTestId("button") };
}

describe("Button", () => {
  it("renders a primary medium button by default", () => {
    const { element } = renderButton();
    expect(element.tagName).toBe("BUTTON");
    expect(element.dataset.variant).toBe("primary");
    expect(element.dataset.size).toBe("md");
  });

  it.each(["primary", "secondary", "danger"] as const)(
    "renders the %s variant",
    (variant) => {
      const { element } = renderButton({ variant });
      expect(element.dataset.variant).toBe(variant);
    },
  );

  it("renders the small size", () => {
    const { element } = renderButton({ size: "sm" });
    expect(element.dataset.size).toBe("sm");
  });

  it("renders its children", () => {
    const { view, element } = renderButton();
    expect(element.contains(view.getByTestId("button-label"))).toBe(true);
  });

  it("renders a link when given href", () => {
    const { element } = renderButton({ href: "/retro/new" });
    expect(element.tagName).toBe("A");
    expect(element.getAttribute("href")).toBe("/retro/new");
  });

  it("appends the caller's classes", () => {
    const { element } = renderButton({ class: "caller-class" });
    expect(element.classList.contains("caller-class")).toBe(true);
  });

  it("uses the given test ID", () => {
    const view = render(Button, { children, testId: "save" });
    expect(view.queryByTestId("save")).not.toBeNull();
    expect(view.queryByTestId("button")).toBeNull();
  });

  it("passes other attributes through", () => {
    const { element } = renderButton({
      type: "submit",
      disabled: true,
      "aria-label": "Send it",
      "data-armed": "true",
    });
    expect(element.getAttribute("type")).toBe("submit");
    expect((element as HTMLButtonElement).disabled).toBe(true);
    expect(element.getAttribute("aria-label")).toBe("Send it");
    expect(element.dataset.armed).toBe("true");
  });

  it("passes event handlers through", async () => {
    const onclick = vi.fn();
    const onkeydown = vi.fn();
    const onblur = vi.fn();
    const { element } = renderButton({ onclick, onkeydown, onblur });
    await fireEvent.click(element);
    await fireEvent.keyDown(element, { key: "Escape" });
    await fireEvent.blur(element);
    expect(onclick).toHaveBeenCalledOnce();
    expect(onkeydown).toHaveBeenCalledOnce();
    expect(onblur).toHaveBeenCalledOnce();
  });

  it("binds the rendered element to ref", () => {
    let ref: HTMLElement | undefined;
    const view = render(Button, {
      children,
      get ref() {
        return ref;
      },
      set ref(element: HTMLElement | undefined) {
        ref = element;
      },
    });
    expect(ref).toBe(view.getByTestId("button"));
  });
});
