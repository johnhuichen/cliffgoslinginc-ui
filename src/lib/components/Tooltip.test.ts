import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";

import Tooltip from "./Tooltip.svelte";

const children = createRawSnippet(() => ({
  render: () => `<button type="button" data-testid="target">i</button>`,
}));

function renderTooltip(props: Record<string, unknown> = {}) {
  const view = render(Tooltip, { text: "Copy link", children, ...props });
  const testId = (props.testId as string | undefined) ?? "tooltip";
  const label = () =>
    document.querySelector<HTMLElement>(`[data-testid="${testId}-label"]`);
  const wrapper = view.getByTestId(testId);
  // Absent when a test passes its own children.
  const target = view.queryByTestId("target")!;
  return { view, label, wrapper, target };
}

function rect(left: number, top: number, height = 20): DOMRect {
  return {
    left,
    top,
    right: left + 20,
    bottom: top + height,
    width: 20,
    height,
    x: left,
    y: top,
    toJSON: () => ({}),
  };
}

function mockRect(element: HTMLElement, left: number, top: number) {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue(rect(left, top));
}

describe("Tooltip", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is hidden at first", () => {
    const { label } = renderTooltip();
    expect(label()).toBeNull();
  });

  it("shows on hover and hides when the pointer leaves", async () => {
    const { label, wrapper } = renderTooltip();
    await fireEvent.pointerEnter(wrapper);
    expect(label()).not.toBeNull();
    await fireEvent.pointerLeave(wrapper);
    expect(label()).toBeNull();
  });

  it("shows on keyboard focus and hides on blur", async () => {
    const { label, target } = renderTooltip();
    await fireEvent.focusIn(target);
    expect(label()).not.toBeNull();
    await fireEvent.focusOut(target);
    expect(label()).toBeNull();
  });

  it("stays shown while focused after the pointer leaves", async () => {
    const { label, wrapper, target } = renderTooltip();
    await fireEvent.focusIn(target);
    await fireEvent.pointerEnter(wrapper);
    await fireEvent.pointerLeave(wrapper);
    expect(label()).not.toBeNull();
  });

  it("stays shown while hovered after focus leaves", async () => {
    const { label, wrapper, target } = renderTooltip();
    await fireEvent.pointerEnter(wrapper);
    await fireEvent.focusIn(target);
    await fireEvent.focusOut(target);
    expect(label()).not.toBeNull();
  });

  it("hides on Escape while hovered and focused", async () => {
    const { label, wrapper, target } = renderTooltip();
    await fireEvent.pointerEnter(wrapper);
    await fireEvent.focusIn(target);
    await fireEvent.keyDown(document.body, { key: "Escape" });
    expect(label()).toBeNull();
  });

  it("stays shown on other keys", async () => {
    const { label, wrapper } = renderTooltip();
    await fireEvent.pointerEnter(wrapper);
    await fireEvent.keyDown(document.body, { key: "Enter" });
    expect(label()).not.toBeNull();
  });

  it("renders the label in document.body, outside the wrapper", async () => {
    const { label, wrapper } = renderTooltip();
    await fireEvent.pointerEnter(wrapper);
    expect(label()!.parentElement).toBe(document.body);
    expect(wrapper.contains(label())).toBe(false);
  });

  it("describes the focused element by its label while shown", async () => {
    const { label, target } = renderTooltip();
    await fireEvent.focusIn(target);
    expect(label()!.getAttribute("role")).toBe("tooltip");
    expect(target.getAttribute("aria-describedby")).toBe(label()!.id);
    await fireEvent.focusOut(target);
    expect(target.hasAttribute("aria-describedby")).toBe(false);
  });

  it("describes the focused element rather than the child wrapping it", async () => {
    const nested = createRawSnippet(() => ({
      render: () =>
        `<span data-testid="outer"><button type="button" data-testid="inner">i</button></span>`,
    }));
    const { label, view } = renderTooltip({ children: nested });
    const inner = view.getByTestId("inner");
    await fireEvent.focusIn(inner);
    expect(inner.getAttribute("aria-describedby")).toBe(label()!.id);
    expect(view.getByTestId("outer").hasAttribute("aria-describedby")).toBe(
      false,
    );
  });

  it("keeps the described element's own descriptions", async () => {
    const described = createRawSnippet(() => ({
      render: () =>
        `<button type="button" aria-describedby="hint" data-testid="target">i</button>`,
    }));
    const { label, view } = renderTooltip({ children: described });
    const button = view.getByTestId("target");
    await fireEvent.focusIn(button);
    expect(button.getAttribute("aria-describedby")).toBe(`hint ${label()!.id}`);
    await fireEvent.focusOut(button);
    expect(button.getAttribute("aria-describedby")).toBe("hint");
  });

  it("describes its first child while hovered", async () => {
    const { label, wrapper, target } = renderTooltip();
    await fireEvent.pointerEnter(wrapper);
    expect(target.getAttribute("aria-describedby")).toBe(label()!.id);
  });

  it("places the label above the wrapper by default", async () => {
    const { label, wrapper } = renderTooltip();
    mockRect(wrapper, 100, 200);
    await fireEvent.pointerEnter(wrapper);
    expect(label()!.style.bottom).toBe(`${window.innerHeight - 200 + 5}px`);
    expect(label()!.style.left).toBe("100px");
  });

  it("places the label below the wrapper when asked", async () => {
    const { label, wrapper } = renderTooltip({ placement: "below" });
    mockRect(wrapper, 100, 200);
    await fireEvent.pointerEnter(wrapper);
    expect(label()!.style.top).toBe("225px");
  });

  it("places the label below a wrapper too near the top for it to fit above", async () => {
    // The label's height; the wrapper's own mock below overrides this for the wrapper.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      rect(0, 0, 24),
    );
    const { label, wrapper } = renderTooltip();
    mockRect(wrapper, 100, 12);
    await fireEvent.pointerEnter(wrapper);
    expect(label()!.style.top).toBe("37px");
  });

  it("hides on Escape even when the focused element stops it", async () => {
    const { label, target } = renderTooltip();
    target.addEventListener("keydown", (event) => event.stopPropagation());
    await fireEvent.focusIn(target);
    await fireEvent.keyDown(target, { key: "Escape" });
    expect(label()).toBeNull();
  });

  it("follows the wrapper on scroll", async () => {
    const { label, wrapper } = renderTooltip({ placement: "below" });
    mockRect(wrapper, 100, 200);
    await fireEvent.pointerEnter(wrapper);
    mockRect(wrapper, 100, 400);
    await fireEvent.scroll(document.body);
    expect(label()!.style.top).toBe("425px");
  });

  it("removes its label from document.body when unmounted", async () => {
    const { label, wrapper, view } = renderTooltip();
    await fireEvent.pointerEnter(wrapper);
    view.unmount();
    expect(label()).toBeNull();
  });

  it("appends the caller's classes", () => {
    const { wrapper } = renderTooltip({ class: "caller-class" });
    expect(wrapper.classList.contains("caller-class")).toBe(true);
  });

  it("uses the given test ID for its parts", async () => {
    const { label, wrapper } = renderTooltip({ testId: "copy-tooltip" });
    await fireEvent.pointerEnter(wrapper);
    expect(label()).not.toBeNull();
  });
});
