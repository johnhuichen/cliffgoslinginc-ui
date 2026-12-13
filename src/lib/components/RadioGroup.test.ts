import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";

import RadioGroup from "./RadioGroup.svelte";
import type { SelectOption } from "./Select.types";

const options: SelectOption[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

function renderGroup(initial?: string, groupOptions = options) {
  let value = initial;
  const view = render(RadioGroup, {
    legend: "Period",
    options: groupOptions,
    get value() {
      return value;
    },
    set value(next: string | undefined) {
      value = next;
    },
  });
  const buttons = view.getAllByTestId("radio-group-option");
  const checked = () =>
    buttons.map((button) => button.getAttribute("aria-checked") === "true");
  const tabbable = () => buttons.map((button) => button.tabIndex === 0);
  return { view, buttons, checked, tabbable, value: () => value };
}

describe("RadioGroup", () => {
  it("is labelled by its legend", () => {
    const { view } = renderGroup();
    expect(
      view.getByTestId("radio-group").getAttribute("aria-labelledby"),
    ).toBe(view.getByTestId("radio-group-legend").id);
  });

  it("checks the option matching the value", () => {
    const { checked } = renderGroup("week");
    expect(checked()).toEqual([false, true, false]);
  });

  it("selects a clicked option", async () => {
    const { buttons, value } = renderGroup("day");
    await fireEvent.click(buttons[2]);
    expect(value()).toBe("month");
  });

  it("doesn't select a disabled option", async () => {
    const { buttons, value } = renderGroup("day", [
      options[0],
      { ...options[1], disabled: true },
    ]);
    await fireEvent.click(buttons[1]);
    expect(value()).toBe("day");
  });

  it("lets Tab reach only the selected option", () => {
    const { tabbable } = renderGroup("month");
    expect(tabbable()).toEqual([false, false, true]);
  });

  it("lets Tab reach the first enabled option while none is selected", () => {
    const { tabbable } = renderGroup(undefined, [
      { ...options[0], disabled: true },
      options[1],
      options[2],
    ]);
    expect(tabbable()).toEqual([false, true, false]);
  });

  it("checks a disabled option matching the value, but lets Tab reach the first enabled one", () => {
    const { checked, tabbable } = renderGroup("week", [
      options[0],
      { ...options[1], disabled: true },
      options[2],
    ]);
    expect(checked()).toEqual([false, true, false]);
    expect(tabbable()).toEqual([true, false, false]);
  });

  it.each([
    ["ArrowDown", "day", "week"],
    ["ArrowRight", "day", "week"],
    ["ArrowUp", "week", "day"],
    ["ArrowLeft", "week", "day"],
    ["ArrowDown", "month", "day"],
    ["ArrowUp", "day", "month"],
  ])("moves %s from %s to %s", async (key, from, to) => {
    const { buttons, value } = renderGroup(from);
    const index = options.findIndex((option) => option.value === from);
    await fireEvent.keyDown(buttons[index], { key });
    expect(value()).toBe(to);
    expect(document.activeElement).toBe(
      buttons[options.findIndex((option) => option.value === to)],
    );
  });

  it("skips disabled options with the arrow keys", async () => {
    const { buttons, value } = renderGroup("day", [
      options[0],
      { ...options[1], disabled: true },
      options[2],
    ]);
    await fireEvent.keyDown(buttons[0], { key: "ArrowDown" });
    expect(value()).toBe("month");
  });

  it("ignores other keys", async () => {
    const { buttons, value } = renderGroup("day");
    await fireEvent.keyDown(buttons[0], { key: "a" });
    expect(value()).toBe("day");
  });
});
