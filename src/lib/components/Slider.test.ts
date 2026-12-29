import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";

import Slider from "./Slider.svelte";

function renderSlider(props: Record<string, unknown> = {}) {
  const onchange = vi.fn();
  const view = render(Slider, {
    label: "Growth rate",
    value: 5,
    min: 0,
    max: 10,
    onchange,
    ...props,
  });
  const input = view.getByTestId(
    `${props.testId ?? "slider"}-input`,
  ) as HTMLInputElement;
  return { view, onchange, input };
}

describe("Slider", () => {
  it("renders the range with min, max, step and value", () => {
    const { input } = renderSlider({ min: 2, max: 20, step: 2, value: 8 });
    expect(input.type).toBe("range");
    expect(input.min).toBe("2");
    expect(input.max).toBe("20");
    expect(input.step).toBe("2");
    expect(input.value).toBe("8");
  });

  it("steps by 1 by default", () => {
    const { input } = renderSlider();
    expect(input.step).toBe("1");
  });

  it("calls onchange with the number as the input moves", async () => {
    const { input, onchange } = renderSlider();
    await fireEvent.input(input, { target: { value: "7" } });
    await fireEvent.input(input, { target: { value: "8" } });
    expect(onchange).toHaveBeenNthCalledWith(1, 7);
    expect(onchange).toHaveBeenNthCalledWith(2, 8);
  });

  it("follows the value prop", async () => {
    const { view, input } = renderSlider();
    await view.rerender({ value: 3 });
    expect(input.value).toBe("3");
  });

  it.each([
    [-4, "0"],
    [99, "10"],
  ])("shows value %s clamped to %s", (value, shown) => {
    const { input } = renderSlider({ value });
    expect(input.value).toBe(shown);
  });

  it("formats the end labels with formatValue", () => {
    const { view } = renderSlider({
      min: 0,
      max: 50,
      formatValue: (v: number) => `${v}%`,
    });
    expect(view.getByTestId("slider-min").textContent).toBe("0%");
    expect(view.getByTestId("slider-max").textContent).toBe("50%");
  });

  it("shows the end labels with String by default", () => {
    const { view } = renderSlider({ min: 1, max: 9 });
    expect(view.getByTestId("slider-min").textContent).toBe("1");
    expect(view.getByTestId("slider-max").textContent).toBe("9");
  });

  it("disables the input", () => {
    const { input } = renderSlider({ disabled: true });
    expect(input.disabled).toBe(true);
  });

  it("is enabled by default", () => {
    const { input } = renderSlider();
    expect(input.disabled).toBe(false);
  });

  it("names the input with label", () => {
    const { input } = renderSlider({ label: "Discount rate" });
    expect(input.getAttribute("aria-label")).toBe("Discount rate");
  });

  it("uses testId for the root and the input", () => {
    const { view, input } = renderSlider({ testId: "growth" });
    expect(view.getByTestId("growth").contains(input)).toBe(true);
  });

  it("appends class to the root", () => {
    const { view } = renderSlider({ class: "w-64" });
    expect(view.getByTestId("slider").classList.contains("w-64")).toBe(true);
  });

  describe("value label", () => {
    it("shows the value, updating with the prop and the input", async () => {
      const { view, input } = renderSlider();
      expect(view.getByTestId("slider-value").textContent?.trim()).toBe("5");
      await view.rerender({ value: 8 });
      expect(view.getByTestId("slider-value").textContent?.trim()).toBe("8");
      await fireEvent.input(input, { target: { value: "2" } });
      await view.rerender({ value: 2 });
      expect(view.getByTestId("slider-value").textContent?.trim()).toBe("2");
    });

    it("formats the value with formatValue", () => {
      const { view } = renderSlider({
        formatValue: (v: number) => `${v}×`,
      });
      expect(view.getByTestId("slider-value").textContent?.trim()).toBe("5×");
    });

    it("shows the clamped value", () => {
      const { view } = renderSlider({ value: 99 });
      expect(view.getByTestId("slider-value").textContent?.trim()).toBe("10");
    });

    it("moves right as the value grows", async () => {
      const { view } = renderSlider({ value: 2 });
      const fraction = () =>
        Number(
          view.getByTestId("slider-value").style.getPropertyValue("--fraction"),
        );
      const low = fraction();
      await view.rerender({ value: 8 });
      expect(low).toBeCloseTo(0.2);
      expect(fraction()).toBeCloseTo(0.8);
    });

    it("sits at the start when max is not above min", () => {
      const { view } = renderSlider({ min: 5, max: 5, value: 5 });
      expect(
        view.getByTestId("slider-value").style.getPropertyValue("--fraction"),
      ).toBe("0");
    });

    it("is under the track, in the track's wrapper", () => {
      const { view, input } = renderSlider();
      const wrapper = view.getByTestId("slider-track");
      const value = view.getByTestId("slider-value");
      expect(wrapper.contains(input)).toBe(true);
      expect(wrapper.contains(value)).toBe(true);
      expect(
        input.compareDocumentPosition(value) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });
  });

  it("puts min, track and max in one row, in that order", () => {
    const { view } = renderSlider();
    const root = view.getByTestId("slider");
    const children = Array.from(root.children);
    expect(children).toEqual([
      view.getByTestId("slider-min"),
      view.getByTestId("slider-track"),
      view.getByTestId("slider-max"),
    ]);
    expect(root.classList.contains("flex")).toBe(true);
    expect(root.classList.contains("flex-col")).toBe(false);
  });
});
