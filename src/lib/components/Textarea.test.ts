import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";

import Textarea from "./Textarea.svelte";

function renderTextarea(props: Record<string, unknown> = {}) {
  const view = render(Textarea, props);
  return {
    view,
    element: view.getByTestId("textarea") as HTMLTextAreaElement,
  };
}

describe("Textarea", () => {
  it("shows the given value", () => {
    const { element } = renderTextarea({ value: "hello" });
    expect(element.value).toBe("hello");
  });

  it("writes typed text back to the bound value", async () => {
    let value = "";
    const { element } = renderTextarea({
      get value() {
        return value;
      },
      set value(next: string) {
        value = next;
      },
    });
    await fireEvent.input(element, { target: { value: "typed" } });
    expect(value).toBe("typed");
  });

  it("passes other attributes through", () => {
    const { element } = renderTextarea({
      placeholder: "Write a card",
      required: true,
    });
    expect(element.placeholder).toBe("Write a card");
    expect(element.required).toBe(true);
  });

  it("binds the rendered element to ref", () => {
    let ref: HTMLTextAreaElement | undefined;
    const { element } = renderTextarea({
      get ref() {
        return ref;
      },
      set ref(next: HTMLTextAreaElement | undefined) {
        ref = next;
      },
    });
    expect(ref).toBe(element);
  });

  it.each([{ ctrlKey: true }, { metaKey: true }])(
    "submits on Enter with %o",
    async (modifier) => {
      const onsubmit = vi.fn();
      const { element } = renderTextarea({ onsubmit });
      await fireEvent.keyDown(element, { key: "Enter", ...modifier });
      expect(onsubmit).toHaveBeenCalledOnce();
    },
  );

  it("leaves plain Enter to start a new line", async () => {
    const onsubmit = vi.fn();
    const { element } = renderTextarea({ onsubmit });
    const notPrevented = await fireEvent.keyDown(element, { key: "Enter" });
    expect(onsubmit).not.toHaveBeenCalled();
    expect(notPrevented).toBe(true);
  });

  it("doesn't submit while an input method is composing", async () => {
    const onsubmit = vi.fn();
    const { element } = renderTextarea({ onsubmit });
    await fireEvent.keyDown(element, {
      key: "Enter",
      ctrlKey: true,
      isComposing: true,
    });
    expect(onsubmit).not.toHaveBeenCalled();
  });

  it("cancels on Escape", async () => {
    const oncancel = vi.fn();
    const { element } = renderTextarea({ oncancel });
    await fireEvent.keyDown(element, { key: "Escape" });
    expect(oncancel).toHaveBeenCalledOnce();
  });

  it("still runs the caller's own keydown handler", async () => {
    const onkeydown = vi.fn();
    const onsubmit = vi.fn();
    const { element } = renderTextarea({ onkeydown, onsubmit });
    await fireEvent.keyDown(element, { key: "Enter", ctrlKey: true });
    expect(onkeydown).toHaveBeenCalledOnce();
    expect(onsubmit).toHaveBeenCalledOnce();
  });
});
