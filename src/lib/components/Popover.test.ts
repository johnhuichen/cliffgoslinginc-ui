import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";

import Popover from "./Popover.svelte";

// A raw snippet renders once, so passing `open` to the trigger is tested in HelpTooltip's tests.
const trigger = createRawSnippet(() => ({
  render: () =>
    `<button type="button" data-testid="toggle"><span data-testid="toggle-icon">i</span></button>`,
}));

const children = createRawSnippet(() => ({
  render: () => `<p data-testid="popover-text">Help text</p>`,
}));

function renderPopover(props: Record<string, unknown> = {}) {
  const view = render(Popover, { trigger, children, ...props });
  const content = () =>
    document.querySelector('[data-testid="popover-content"]');
  return { view, content };
}

function mockRect(element: HTMLElement, left: number, top: number) {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
    left,
    top,
    right: left + 20,
    bottom: top + 20,
    width: 20,
    height: 20,
    x: left,
    y: top,
    toJSON: () => ({}),
  });
}

describe("Popover", () => {
  it("starts closed", () => {
    const { content } = renderPopover();
    expect(content()).toBeNull();
  });

  it("opens and closes from its trigger", async () => {
    const { view, content } = renderPopover();
    await fireEvent.click(view.getByTestId("toggle"));
    expect(content()).not.toBeNull();
    await fireEvent.click(view.getByTestId("toggle"));
    expect(content()).toBeNull();
  });

  it("renders its content in document.body, outside the trigger", async () => {
    const { view, content } = renderPopover();
    await fireEvent.click(view.getByTestId("toggle"));
    const element = content()!;
    expect(element.parentElement).toBe(document.body);
    expect(view.container.contains(element)).toBe(false);
    expect(element.contains(view.getByTestId("popover-text"))).toBe(true);
  });

  it("removes its content from document.body when unmounted", async () => {
    const { view, content } = renderPopover();
    await fireEvent.click(view.getByTestId("toggle"));
    view.unmount();
    expect(content()).toBeNull();
  });

  it("opens to the right of a trigger in the left half of the window", async () => {
    const { view, content } = renderPopover();
    mockRect(view.getByTestId("popover-trigger"), 100, 200);
    await fireEvent.click(view.getByTestId("toggle"));
    const style = (content() as HTMLElement).style;
    expect(style.left).toBe("125px");
    expect(style.top).toBe("200px");
    expect(style.right).toBe("");
  });

  it("opens to the left of a trigger in the right half of the window", async () => {
    const { view, content } = renderPopover();
    mockRect(view.getByTestId("popover-trigger"), window.innerWidth - 100, 200);
    await fireEvent.click(view.getByTestId("toggle"));
    const style = (content() as HTMLElement).style;
    expect(style.right).toBe("105px");
    expect(style.left).toBe("");
  });

  it("follows the trigger on scroll", async () => {
    const { view, content } = renderPopover();
    const triggerWrapper = view.getByTestId("popover-trigger");
    mockRect(triggerWrapper, 100, 200);
    await fireEvent.click(view.getByTestId("toggle"));
    mockRect(triggerWrapper, 100, 300);
    await fireEvent.scroll(document.body);
    expect((content() as HTMLElement).style.top).toBe("300px");
  });

  it("follows the trigger on resize", async () => {
    const { view, content } = renderPopover();
    const triggerWrapper = view.getByTestId("popover-trigger");
    mockRect(triggerWrapper, 100, 200);
    await fireEvent.click(view.getByTestId("toggle"));
    mockRect(triggerWrapper, 100, 250);
    await fireEvent(window, new Event("resize"));
    expect((content() as HTMLElement).style.top).toBe("250px");
  });

  it("closes on a pointerdown outside the trigger and the content", async () => {
    const { view, content } = renderPopover();
    await fireEvent.click(view.getByTestId("toggle"));
    await fireEvent.pointerDown(document.body);
    expect(content()).toBeNull();
  });

  it("stays open on a pointerdown inside the content", async () => {
    const { view, content } = renderPopover();
    await fireEvent.click(view.getByTestId("toggle"));
    await fireEvent.pointerDown(view.getByTestId("popover-text"));
    expect(content()).not.toBeNull();
  });

  it("stays open on a pointerdown on the trigger's inner element", async () => {
    const { view, content } = renderPopover();
    await fireEvent.click(view.getByTestId("toggle"));
    await fireEvent.pointerDown(view.getByTestId("toggle-icon"));
    expect(content()).not.toBeNull();
  });

  it("closes on Escape", async () => {
    const { view, content } = renderPopover();
    await fireEvent.click(view.getByTestId("toggle"));
    await fireEvent.keyDown(document.body, { key: "Escape" });
    expect(content()).toBeNull();
  });

  it("keeps the Escape that closes it from reaching other window listeners", async () => {
    const { view } = renderPopover();
    await fireEvent.click(view.getByTestId("toggle"));
    const windowListener = vi.fn();
    window.addEventListener("keydown", windowListener);
    await fireEvent.keyDown(document.body, { key: "Escape" });
    window.removeEventListener("keydown", windowListener);
    expect(windowListener).not.toHaveBeenCalled();
  });

  it("lets Escape through to other window listeners while closed", async () => {
    renderPopover();
    const windowListener = vi.fn();
    window.addEventListener("keydown", windowListener);
    await fireEvent.keyDown(document.body, { key: "Escape" });
    window.removeEventListener("keydown", windowListener);
    expect(windowListener).toHaveBeenCalledOnce();
  });

  it("stays open on other keys", async () => {
    const { view, content } = renderPopover();
    await fireEvent.click(view.getByTestId("toggle"));
    await fireEvent.keyDown(document.body, { key: "Enter" });
    expect(content()).not.toBeNull();
  });

  it("opens and closes with its open prop", async () => {
    const { view, content } = renderPopover({ open: true });
    expect(content()).not.toBeNull();
    await view.rerender({ open: false });
    expect(content()).toBeNull();
  });

  it("writes its open state back to a bound open", async () => {
    const written: boolean[] = [];
    let open = false;
    const view = render(Popover, {
      trigger,
      children,
      get open() {
        return open;
      },
      set open(next: boolean) {
        open = next;
        written.push(next);
      },
    });
    await fireEvent.click(view.getByTestId("toggle"));
    await fireEvent.click(view.getByTestId("toggle"));
    expect(written).toEqual([true, false]);
  });

  it("opens below a trigger with placement below", async () => {
    const { view, content } = renderPopover({ placement: "below" });
    mockRect(view.getByTestId("popover-trigger"), 100, 200);
    await fireEvent.click(view.getByTestId("toggle"));
    const style = (content() as HTMLElement).style;
    expect(style.top).toBe("225px");
    expect(style.left).toBe("100px");
  });

  it("uses the given test ID for its parts", async () => {
    const { view } = renderPopover({ testId: "info" });
    expect(view.queryByTestId("info-trigger")).not.toBeNull();
    await fireEvent.click(view.getByTestId("toggle"));
    expect(
      document.querySelector('[data-testid="info-content"]'),
    ).not.toBeNull();
  });
});
