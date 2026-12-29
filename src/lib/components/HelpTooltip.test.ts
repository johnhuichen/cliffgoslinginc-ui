import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";

import HelpTooltip from "./HelpTooltip.svelte";

// Opening, positioning and closing are Popover's, and tested there.

const children = createRawSnippet(() => ({
  render: () => `<p data-testid="help-text">Help text</p>`,
}));

const content = () =>
  document.querySelector('[data-testid="help-tooltip-content"]');

describe("HelpTooltip", () => {
  it("shows its help text from the i button", async () => {
    const view = render(HelpTooltip, { children });
    expect(content()).toBeNull();
    await fireEvent.click(view.getByTestId("help-tooltip-button"));
    expect(content()?.contains(view.getByTestId("help-text"))).toBe(true);
  });

  it("marks the i button expanded while open", async () => {
    const view = render(HelpTooltip, { children });
    const button = view.getByTestId("help-tooltip-button");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    await fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
  });

  it("labels the i button", () => {
    const view = render(HelpTooltip, { children, "aria-label": "About P/E" });
    expect(
      view.getByTestId("help-tooltip-button").getAttribute("aria-label"),
    ).toBe("About P/E");
  });

  it("shows an i and not a ? on the button", () => {
    const view = render(HelpTooltip, { children });
    const text = view.getByTestId("help-tooltip-button").textContent?.trim();
    expect(text).toBe("i");
    expect(text).not.toBe("?");
  });

  it("uses the given test ID for its parts", async () => {
    const view = render(HelpTooltip, { children, testId: "pe-help" });
    await fireEvent.click(view.getByTestId("pe-help-button"));
    expect(
      document.querySelector('[data-testid="pe-help-content"]'),
    ).not.toBeNull();
  });
});
