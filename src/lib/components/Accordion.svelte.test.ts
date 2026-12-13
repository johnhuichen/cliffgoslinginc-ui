import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";

import Accordion from "./Accordion.svelte";
import type { AccordionItem } from "./Accordion.types";

function content(testId: string) {
  return createRawSnippet(() => ({
    render: () => `<p data-testid="${testId}">x</p>`,
  }));
}

const items: AccordionItem[] = [
  { id: "a", title: "A", content: content("content-a") },
  { id: "b", title: "B", content: content("content-b") },
  { id: "c", title: "C", content: content("content-c") },
];

function renderAccordion(
  props: { single?: boolean; open?: string[]; testId?: string } = {},
) {
  // Reactive, as a parent's `bind:open` state is, so the accordion re-renders when it sets open.
  let open = $state(props.open ?? []);
  const view = render(Accordion, {
    items,
    ...props,
    get open() {
      return open;
    },
    set open(next: string[]) {
      open = next;
    },
  });
  const testId = props.testId ?? "accordion";
  const sections = () =>
    view.getAllByTestId(`${testId}-item`) as HTMLDetailsElement[];
  const summaries = () => view.getAllByTestId(`${testId}-summary`);
  const openStates = () => sections().map((section) => section.open);
  return { view, sections, summaries, openStates, open: () => open };
}

describe("Accordion", () => {
  it("renders a section per item, all closed by default", () => {
    const { openStates } = renderAccordion();
    expect(openStates()).toEqual([false, false, false]);
  });

  it("opens the sections whose ids are in open", () => {
    const { openStates } = renderAccordion({ open: ["a", "c"] });
    expect(openStates()).toEqual([true, false, true]);
  });

  it("renders each item's content inside its section", () => {
    const { view, sections } = renderAccordion();
    expect(sections()[1].contains(view.getByTestId("content-b"))).toBe(true);
  });

  it("opens a section from its summary and adds it to open", async () => {
    const { summaries, openStates, open } = renderAccordion();
    await fireEvent.click(summaries()[1]);
    expect(openStates()).toEqual([false, true, false]);
    expect(open()).toEqual(["b"]);
  });

  it("closes an open section from its summary and removes it from open", async () => {
    const { summaries, openStates, open } = renderAccordion({
      open: ["a", "b"],
    });
    await fireEvent.click(summaries()[0]);
    expect(openStates()).toEqual([false, true, false]);
    expect(open()).toEqual(["b"]);
  });

  it("keeps several sections open by default", async () => {
    const { summaries, openStates, open } = renderAccordion();
    await fireEvent.click(summaries()[0]);
    await fireEvent.click(summaries()[2]);
    expect(openStates()).toEqual([true, false, true]);
    expect(open()).toEqual(["a", "c"]);
  });

  it("closes the other sections when single and one opens", async () => {
    const { summaries, openStates, open } = renderAccordion({
      single: true,
      open: ["a"],
    });
    await fireEvent.click(summaries()[2]);
    expect(openStates()).toEqual([false, false, true]);
    expect(open()).toEqual(["c"]);
  });

  it("leaves none open when single and the open one closes", async () => {
    const { summaries, openStates, open } = renderAccordion({
      single: true,
      open: ["b"],
    });
    await fireEvent.click(summaries()[1]);
    expect(openStates()).toEqual([false, false, false]);
    expect(open()).toEqual([]);
  });

  it("follows a change to open from outside", async () => {
    const { view, openStates } = renderAccordion();
    await view.rerender({ open: ["b"] });
    expect(openStates()).toEqual([false, true, false]);
  });

  it("appends the caller's classes", () => {
    const view = render(Accordion, { items, class: "caller-class" });
    expect(
      view.getByTestId("accordion").classList.contains("caller-class"),
    ).toBe(true);
  });

  it("uses the given test ID for its parts", () => {
    const { view } = renderAccordion({ testId: "faq" });
    expect(view.queryByTestId("faq")).not.toBeNull();
    expect(view.getAllByTestId("faq-item")).toHaveLength(3);
    expect(view.getAllByTestId("faq-summary")).toHaveLength(3);
    expect(view.getAllByTestId("faq-content")).toHaveLength(3);
  });
});
