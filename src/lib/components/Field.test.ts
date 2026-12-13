import { render, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";

import FieldHarness from "./FieldHarness.test.svelte";

const kinds = ["text-input", "textarea", "select", "checkbox"] as const;

function renderField(props: {
  kind?: (typeof kinds)[number];
  hint?: string;
  error?: string;
}) {
  const view = render(FieldHarness, { kind: "text-input", ...props });
  // Scoped to this field, so a test can render two.
  const field = within(view.container);
  return {
    view,
    label: field.getByTestId("field-label") as HTMLLabelElement,
    input: field.getByTestId("input"),
  };
}

describe("Field", () => {
  it.each(kinds)("labels a %s", (kind) => {
    const { label, input } = renderField({ kind });
    expect(input.id).not.toBe("");
    expect(label.htmlFor).toBe(input.id);
    expect(label.id).not.toBe("");
    expect(input.getAttribute("aria-labelledby")?.split(" ")[0]).toBe(label.id);
  });

  it("names a checkbox by both its field's label and its own text", () => {
    const { view, label, input } = renderField({ kind: "checkbox" });
    expect(input.getAttribute("aria-labelledby")).toBe(
      `${label.id} ${view.getByTestId("input-label").id}`,
    );
  });

  it.each(kinds)("describes a %s by its hint and error", (kind) => {
    const { view, input } = renderField({
      kind,
      hint: "Hint",
      error: "Error",
    });
    expect(input.getAttribute("aria-describedby")).toBe(
      `${view.getByTestId("field-hint").id} ${view.getByTestId("field-error").id}`,
    );
  });

  it.each(kinds)("marks a %s invalid while there's an error", async (kind) => {
    const { view, input } = renderField({ kind, error: "Error" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    await view.rerender({ error: undefined });
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    expect(view.queryByTestId("field-error")).toBeNull();
  });

  it("describes the input by the hint alone", () => {
    const { view, input } = renderField({ hint: "Hint" });
    expect(input.getAttribute("aria-describedby")).toBe(
      view.getByTestId("field-hint").id,
    );
    expect(input.hasAttribute("aria-invalid")).toBe(false);
  });

  it("leaves an input without hint or error undescribed", () => {
    const { input } = renderField({});
    expect(input.hasAttribute("aria-describedby")).toBe(false);
  });

  it("gives each field its own ids", () => {
    const first = renderField({ hint: "Hint" });
    const second = renderField({ hint: "Hint" });
    expect(first.input.id).not.toBe(second.input.id);
  });
});
