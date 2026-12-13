import { fireEvent, render, within } from "@testing-library/svelte";
import { flushSync } from "svelte";
import { describe, expect, it, vi } from "vitest";

import ConfirmButton from "./ConfirmButton.svelte";

function renderButton(props: Record<string, unknown> = {}) {
  const onconfirm = vi.fn();
  const view = render(ConfirmButton, { label: "Delete", onconfirm, ...props });
  const button = view.getByTestId("confirm-button");
  const armed = () => button.getAttribute("data-armed") === "true";
  return { view, button, armed, onconfirm };
}

describe("ConfirmButton", () => {
  it("is a small danger button by default", () => {
    const { button } = renderButton();
    expect(button.dataset.variant).toBe("danger");
    expect(button.dataset.size).toBe("sm");
  });

  it("takes Button's variant and size", () => {
    const { button } = renderButton({ variant: "primary", size: "md" });
    expect(button.dataset.variant).toBe("primary");
    expect(button.dataset.size).toBe("md");
  });

  it("arms on the first click without confirming", async () => {
    const { button, armed, onconfirm } = renderButton();
    await fireEvent.click(button);
    expect(armed()).toBe(true);
    expect(onconfirm).not.toHaveBeenCalled();
  });

  it("shows the armed label only while armed", async () => {
    const { view, button } = renderButton();
    const idle = view.getByTestId("confirm-button-label");
    const armedLabel = view.getByTestId("confirm-button-armed-label");
    expect(idle.classList.contains("hidden")).toBe(false);
    expect(armedLabel.classList.contains("hidden")).toBe(true);
    await fireEvent.click(button);
    expect(idle.classList.contains("hidden")).toBe(true);
    expect(armedLabel.classList.contains("hidden")).toBe(false);
  });

  it("confirms on the second click and disarms", async () => {
    const { button, armed, onconfirm } = renderButton();
    await fireEvent.click(button);
    await fireEvent.click(button);
    expect(onconfirm).toHaveBeenCalledOnce();
    expect(armed()).toBe(false);
  });

  it("arms when the click lands on the label inside the button", async () => {
    const { button, armed } = renderButton();
    // A browser re-renders between the button's handler and the window's. If arming swapped
    // the label for the armed one, the window would see a target no longer in the button.
    const flush = () => flushSync();
    document.body.addEventListener("click", flush);
    await fireEvent.click(within(button).getByTestId("confirm-button-label"));
    document.body.removeEventListener("click", flush);
    expect(armed()).toBe(true);
  });

  it("disarms on a click elsewhere", async () => {
    const { button, armed, onconfirm } = renderButton();
    await fireEvent.click(button);
    await fireEvent.click(document.body);
    expect(armed()).toBe(false);
    expect(onconfirm).not.toHaveBeenCalled();
  });

  it("disarms when it loses focus", async () => {
    const { button, armed } = renderButton();
    await fireEvent.click(button);
    await fireEvent.blur(button);
    expect(armed()).toBe(false);
  });

  it("disarms on Escape wherever focus is", async () => {
    const { button, armed } = renderButton();
    await fireEvent.click(button);
    await fireEvent.keyDown(document.body, { key: "Escape" });
    expect(armed()).toBe(false);
  });

  it("stays armed on other keys", async () => {
    const { button, armed } = renderButton();
    await fireEvent.click(button);
    await fireEvent.keyDown(document.body, { key: "Enter" });
    expect(armed()).toBe(true);
  });

  it("prefixes its aria-label with Confirm while armed", async () => {
    const { button } = renderButton({ ariaLabel: "Delete card" });
    expect(button.getAttribute("aria-label")).toBe("Delete card");
    await fireEvent.click(button);
    expect(button.getAttribute("aria-label")).toBe("Confirm: Delete card");
  });

  it("falls back to its label for the armed aria-label", async () => {
    const { button } = renderButton();
    expect(button.hasAttribute("aria-label")).toBe(false);
    await fireEvent.click(button);
    expect(button.getAttribute("aria-label")).toBe("Confirm: Delete");
  });

  it("uses the given test ID for the button and its labels", () => {
    const view = render(ConfirmButton, {
      label: "Delete",
      onconfirm: vi.fn(),
      testId: "delete-card",
    });
    expect(view.queryByTestId("delete-card")).not.toBeNull();
    expect(view.queryByTestId("delete-card-label")).not.toBeNull();
    expect(view.queryByTestId("delete-card-armed-label")).not.toBeNull();
  });
});
