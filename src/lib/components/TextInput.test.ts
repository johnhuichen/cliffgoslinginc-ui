import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";

import TextInput from "./TextInput.svelte";

function getInput(view: { getByTestId: (id: string) => HTMLElement }) {
  return view.getByTestId("text-input") as HTMLInputElement;
}

describe("TextInput", () => {
  it("shows the given value", () => {
    const view = render(TextInput, { value: "hello" });
    expect(getInput(view).value).toBe("hello");
  });

  it("writes typed text back to the bound value", async () => {
    let value = "";
    const view = render(TextInput, {
      get value() {
        return value;
      },
      set value(next: string) {
        value = next;
      },
    });
    await fireEvent.input(getInput(view), { target: { value: "typed" } });
    expect(value).toBe("typed");
  });

  it("passes other attributes and handlers through", async () => {
    const onkeydown = vi.fn();
    const view = render(TextInput, {
      type: "email",
      placeholder: "you@example.com",
      required: true,
      onkeydown,
    });
    const input = getInput(view);
    await fireEvent.keyDown(input, { key: "Enter" });
    expect(input.type).toBe("email");
    expect(input.placeholder).toBe("you@example.com");
    expect(input.required).toBe(true);
    expect(onkeydown).toHaveBeenCalledOnce();
  });

  it("appends the caller's classes", () => {
    const view = render(TextInput, { class: "caller-class" });
    expect(getInput(view).classList.contains("caller-class")).toBe(true);
  });

  it("binds the rendered element to ref", () => {
    let ref: HTMLInputElement | undefined;
    const view = render(TextInput, {
      get ref() {
        return ref;
      },
      set ref(element: HTMLInputElement | undefined) {
        ref = element;
      },
    });
    expect(ref).toBe(getInput(view));
  });
});
