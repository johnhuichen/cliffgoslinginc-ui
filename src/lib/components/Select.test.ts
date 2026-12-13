import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";

import Select from "./Select.svelte";

const options = [
  { value: "eq", label: "is" },
  { value: "neq", label: "is not" },
  { value: "contains", label: "contains", disabled: true },
];

// Takes the props whole, not spread into defaults, so a test's getters and setters survive.
function renderSelect(props: Record<string, unknown> = { options }) {
  const view = render(Select, props as { options: typeof options });
  return { view, element: view.getByTestId("select") as HTMLSelectElement };
}

describe("Select", () => {
  it("offers one option per entry, in order", () => {
    const { view } = renderSelect();
    const rendered = view.getAllByTestId(
      "select-option",
    ) as HTMLOptionElement[];
    expect(rendered.map((option) => option.value)).toEqual([
      "eq",
      "neq",
      "contains",
    ]);
    expect(rendered.map((option) => option.disabled)).toEqual([
      false,
      false,
      true,
    ]);
  });

  it("selects the option matching the given value", () => {
    const { element } = renderSelect({ options, value: "neq" });
    expect(element.value).toBe("neq");
  });

  it("writes the chosen option back to the bound value", async () => {
    let value = "eq";
    const { element } = renderSelect({
      options,
      get value() {
        return value;
      },
      set value(next: string) {
        value = next;
      },
    });
    await fireEvent.change(element, { target: { value: "neq" } });
    expect(value).toBe("neq");
  });

  it("writes the shown option back to an unset bound value on mount", () => {
    let value: string | undefined;
    const { element } = renderSelect({
      options,
      get value() {
        return value;
      },
      set value(next: string | undefined) {
        value = next;
      },
    });
    expect(element.value).toBe("eq");
    expect(value).toBe("eq");
  });

  it("shows the placeholder while nothing is chosen, and won't let it be picked", () => {
    const { view, element } = renderSelect({
      options,
      value: "",
      placeholder: "Select…",
    });
    const placeholder = view.getByTestId(
      "select-placeholder",
    ) as HTMLOptionElement;
    expect(element.value).toBe("");
    expect(placeholder.selected).toBe(true);
    expect(placeholder.disabled).toBe(true);
  });

  it("passes other attributes and handlers through", async () => {
    const onchange = vi.fn();
    const { element } = renderSelect({ options, required: true, onchange });
    await fireEvent.change(element, { target: { value: "neq" } });
    expect(element.required).toBe(true);
    expect(onchange).toHaveBeenCalledOnce();
  });

  it("binds the rendered element to ref", () => {
    let ref: HTMLSelectElement | undefined;
    const { element } = renderSelect({
      options,
      get ref() {
        return ref;
      },
      set ref(next: HTMLSelectElement | undefined) {
        ref = next;
      },
    });
    expect(ref).toBe(element);
  });
});
