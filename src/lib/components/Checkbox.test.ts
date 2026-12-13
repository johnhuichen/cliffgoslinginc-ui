import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";

import Checkbox from "./Checkbox.svelte";

function renderCheckbox(checked: boolean) {
  const onchange = vi.fn();
  const view = render(Checkbox, { label: "Show logs", checked, onchange });
  return { view, onchange, element: view.getByTestId("checkbox") };
}

describe("Checkbox", () => {
  it("is a checkbox to assistive technology", () => {
    const { element } = renderCheckbox(false);
    expect(element.getAttribute("role")).toBe("checkbox");
  });

  it.each([true, false])("reports checked=%s", (checked) => {
    const { element } = renderCheckbox(checked);
    expect(element.getAttribute("aria-checked")).toBe(String(checked));
  });

  it("follows the checked prop", async () => {
    const { view, element } = renderCheckbox(false);
    await view.rerender({ checked: true });
    expect(element.getAttribute("aria-checked")).toBe("true");
  });

  it.each([true, false])(
    "asks to flip checked=%s on click",
    async (checked) => {
      const { element, onchange } = renderCheckbox(checked);
      await fireEvent.click(element);
      expect(onchange).toHaveBeenCalledExactlyOnceWith(!checked);
    },
  );

  it("doesn't submit a surrounding form", () => {
    const { element } = renderCheckbox(false);
    expect(element.getAttribute("type")).toBe("button");
  });
});
