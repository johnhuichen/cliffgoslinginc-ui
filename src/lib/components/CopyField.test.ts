import { fireEvent, render } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CopyField from "./CopyField.svelte";

function renderField() {
  const view = render(CopyField, { value: "https://example.com/board/1" });
  const button = view.getByTestId("copy-field-button");
  // Waits for the clipboard's promise as well as the click.
  const copy = async () => {
    await fireEvent.click(button);
    await vi.advanceTimersByTimeAsync(0);
  };
  const copied = () => button.dataset.copied === "true";
  return { view, copy, copied };
}

describe("CopyField", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("copies the value", async () => {
    const { copy } = renderField();
    await copy();
    expect(navigator.clipboard.writeText).toHaveBeenCalledExactlyOnceWith(
      "https://example.com/board/1",
    );
  });

  it("shows it copied for 2 seconds", async () => {
    const { copy, copied } = renderField();
    expect(copied()).toBe(false);
    await copy();
    expect(copied()).toBe(true);
    await vi.advanceTimersByTimeAsync(1999);
    expect(copied()).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(copied()).toBe(false);
  });

  it("restarts the 2 seconds on another copy", async () => {
    const { copy, copied } = renderField();
    await copy();
    await vi.advanceTimersByTimeAsync(1500);
    await copy();
    await vi.advanceTimersByTimeAsync(1500);
    expect(copied()).toBe(true);
    await vi.advanceTimersByTimeAsync(500);
    expect(copied()).toBe(false);
  });

  it("doesn't show it copied when the browser refuses", async () => {
    vi.mocked(navigator.clipboard.writeText).mockRejectedValue(
      new Error("denied"),
    );
    const { copy, copied } = renderField();
    await copy();
    expect(copied()).toBe(false);
  });

  it("clears its timer when removed", async () => {
    const { view, copy } = renderField();
    await copy();
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
