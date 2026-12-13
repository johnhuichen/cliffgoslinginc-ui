import { fireEvent, render } from "@testing-library/svelte";
import { flushSync } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ToastStore } from "../toastStore.svelte";
import ToastStack from "./ToastStack.svelte";

// happy-dom runs animations on timers that fake timers don't control, and rejects an unhandled
// promise when Svelte cancels a running one, so each card's fly-in finishes at once instead.
const animate = Element.prototype.animate;

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Element.prototype, "animate").mockImplementation(function (
    this: Element,
    ...args: Parameters<Element["animate"]>
  ) {
    const animation = animate.apply(this, args);
    queueMicrotask(() => animation.finish());
    return animation;
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function renderStack(props: Record<string, unknown> = {}) {
  const store = new ToastStore();
  const view = render(ToastStack, { store, ...props });
  return { store, view };
}

function push(
  store: ToastStore,
  type: "info" | "warning" | "error",
  message: string,
) {
  store.push(type, message);
  flushSync();
}

describe("ToastStack", () => {
  it("renders nothing when there are no toasts", () => {
    const { view } = renderStack();
    expect(view.queryByTestId("toast-stack")).toBeNull();
  });

  it("shows a card per toast, newest first", () => {
    const { store, view } = renderStack();
    push(store, "info", "first");
    push(store, "error", "second");
    expect(
      view
        .getAllByTestId("toast-stack-message")
        .map((message) => message.textContent?.trim()),
    ).toEqual(["second", "first"]);
  });

  it("marks each card with its toast's type", () => {
    const { store, view } = renderStack();
    push(store, "warning", "careful");
    expect(view.getByTestId("toast-stack-card").dataset.type).toBe("warning");
  });

  it("dismisses the clicked card's toast", async () => {
    const { store, view } = renderStack();
    push(store, "info", "first");
    push(store, "info", "second");
    await fireEvent.click(view.getAllByTestId("toast-stack-dismiss")[1]);
    expect(store.toasts.map((toast) => toast.message)).toEqual(["second"]);
    expect(view.getAllByTestId("toast-stack-card")).toHaveLength(1);
  });

  it("removes the stack when the last toast dismisses itself", async () => {
    const store = new ToastStore({ autoDismissMs: 1_000 });
    const view = render(ToastStack, { store });
    push(store, "info", "timed");
    await vi.advanceTimersByTimeAsync(1_000);
    expect(view.queryByTestId("toast-stack")).toBeNull();
  });

  it("uses testId as the prefix of its parts' test IDs", () => {
    const { store, view } = renderStack({ testId: "alerts" });
    push(store, "info", "first");
    expect(view.queryByTestId("alerts")).not.toBeNull();
    expect(view.queryByTestId("alerts-card")).not.toBeNull();
    expect(view.queryByTestId("toast-stack")).toBeNull();
  });
});
