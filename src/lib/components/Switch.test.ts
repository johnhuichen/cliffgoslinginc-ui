import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";

import Switch from "./Switch.svelte";

function renderSwitch(props: Record<string, unknown> = {}) {
  const onchange = vi.fn();
  const view = render(Switch, {
    label: "Notifications",
    checked: false,
    onchange,
    ...props,
  });
  return { view, onchange, element: view.getByTestId("switch") };
}

describe("Switch", () => {
  it("is a switch to assistive technology", () => {
    const { element } = renderSwitch();
    expect(element.getAttribute("role")).toBe("switch");
  });

  it.each([true, false])("reports checked=%s", (checked) => {
    const { element } = renderSwitch({ checked });
    expect(element.getAttribute("aria-checked")).toBe(String(checked));
  });

  it("follows the checked prop", async () => {
    const { view, element } = renderSwitch();
    await view.rerender({ checked: true });
    expect(element.getAttribute("aria-checked")).toBe("true");
  });

  it.each([true, false])(
    "asks to flip checked=%s on click",
    async (checked) => {
      const { element, onchange } = renderSwitch({ checked });
      await fireEvent.click(element);
      expect(onchange).toHaveBeenCalledExactlyOnceWith(!checked);
    },
  );

  it("doesn't flip when disabled", async () => {
    const { element, onchange } = renderSwitch({ disabled: true });
    await fireEvent.click(element);
    expect(onchange).not.toHaveBeenCalled();
  });

  it("doesn't submit a surrounding form", () => {
    const { element } = renderSwitch();
    expect(element.getAttribute("type")).toBe("button");
  });
});
