import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";

import Tabs from "./Tabs.svelte";
import type { TabItem } from "./Tabs.types";

function content(testId: string) {
  return createRawSnippet(() => ({
    render: () => `<p data-testid="${testId}">x</p>`,
  }));
}

const items: TabItem[] = [
  { id: "a", label: "A", content: content("content-a") },
  { id: "b", label: "B", content: content("content-b") },
  { id: "c", label: "C", content: content("content-c") },
];

function renderTabs(props: { value?: string; testId?: string } = {}) {
  // Reactive, as a parent's `bind:value` state is, so the tabs re-render when they set value.
  let value = $state(props.value);
  const view = render(Tabs, {
    items,
    ...props,
    get value() {
      return value;
    },
    set value(next: string | undefined) {
      value = next;
    },
  });
  const testId = props.testId ?? "tabs";
  const tabs = () => view.getAllByTestId(`${testId}-tab`);
  const panels = () => view.getAllByTestId(`${testId}-panel`);
  const selected = () =>
    tabs().map((tab) => tab.getAttribute("aria-selected") === "true");
  const tabbable = () => tabs().map((tab) => tab.tabIndex === 0);
  const shown = () => panels().map((panel) => !panel.hidden);
  return { view, tabs, panels, selected, tabbable, shown, value: () => value };
}

describe("Tabs", () => {
  it("selects the first tab while value matches none", () => {
    const { selected, shown } = renderTabs();
    expect(selected()).toEqual([true, false, false]);
    expect(shown()).toEqual([true, false, false]);
  });

  it("selects the tab matching value and shows only its panel", () => {
    const { selected, shown } = renderTabs({ value: "b" });
    expect(selected()).toEqual([false, true, false]);
    expect(shown()).toEqual([false, true, false]);
  });

  it("renders each item's content in its own panel", () => {
    const { view, panels } = renderTabs();
    expect(panels()[2].contains(view.getByTestId("content-c"))).toBe(true);
  });

  it("links each tab and its panel", () => {
    const { tabs, panels } = renderTabs();
    tabs().forEach((tab, index) => {
      const panel = panels()[index];
      expect(tab.getAttribute("aria-controls")).toBe(panel.id);
      expect(panel.getAttribute("aria-labelledby")).toBe(tab.id);
    });
    expect(new Set(panels().map((panel) => panel.id)).size).toBe(3);
  });

  it("selects a clicked tab", async () => {
    const { tabs, selected, shown, value } = renderTabs({ value: "a" });
    await fireEvent.click(tabs()[2]);
    expect(value()).toBe("c");
    expect(selected()).toEqual([false, false, true]);
    expect(shown()).toEqual([false, false, true]);
  });

  it("lets Tab reach only the selected tab", () => {
    const { tabbable } = renderTabs({ value: "c" });
    expect(tabbable()).toEqual([false, false, true]);
  });

  it.each([
    ["ArrowRight", "a", "b"],
    ["ArrowLeft", "b", "a"],
    ["ArrowRight", "c", "a"],
    ["ArrowLeft", "a", "c"],
    ["Home", "c", "a"],
    ["End", "a", "c"],
  ])("moves %s from %s to %s", async (key, from, to) => {
    const { tabs, value } = renderTabs({ value: from });
    const index = items.findIndex((item) => item.id === from);
    await fireEvent.keyDown(tabs()[index], { key });
    expect(value()).toBe(to);
    expect(document.activeElement).toBe(
      tabs()[items.findIndex((item) => item.id === to)],
    );
  });

  it("moves from the first tab while value matches none", async () => {
    const { tabs, value } = renderTabs();
    await fireEvent.keyDown(tabs()[0], { key: "ArrowRight" });
    expect(value()).toBe("b");
  });

  it("ignores other keys", async () => {
    const { tabs, value } = renderTabs({ value: "a" });
    await fireEvent.keyDown(tabs()[0], { key: "ArrowDown" });
    expect(value()).toBe("a");
  });

  it("follows a change to value from outside", async () => {
    const { view, selected } = renderTabs({ value: "a" });
    await view.rerender({ value: "b" });
    expect(selected()).toEqual([false, true, false]);
  });

  it("appends the caller's classes", () => {
    const view = render(Tabs, { items, class: "caller-class" });
    expect(view.getByTestId("tabs").classList.contains("caller-class")).toBe(
      true,
    );
  });

  it("uses the given test ID for its parts", () => {
    const { view } = renderTabs({ testId: "views" });
    expect(view.queryByTestId("views")).not.toBeNull();
    expect(view.queryByTestId("views-tablist")).not.toBeNull();
    expect(view.getAllByTestId("views-tab")).toHaveLength(3);
    expect(view.getAllByTestId("views-panel")).toHaveLength(3);
  });
});
