import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";

import Modal from "./Modal.svelte";

const children = createRawSnippet(() => ({
  render: () => `<p data-testid="modal-content">Content</p>`,
}));

function renderModal(props: Record<string, unknown> = {}) {
  const onclose = vi.fn();
  const view = render(Modal, { onclose, children, ...props });
  return { view, onclose };
}

describe("Modal", () => {
  it("shows its content inside a modal dialog", () => {
    const { view } = renderModal();
    const dialog = view.getByTestId("modal-dialog");
    expect(dialog.contains(view.getByTestId("modal-content"))).toBe(true);
    expect(dialog.getAttribute("role")).toBe("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
  });

  it("closes on a backdrop click by default", async () => {
    const { view, onclose } = renderModal();
    await fireEvent.click(view.getByTestId("modal-backdrop"));
    expect(onclose).toHaveBeenCalledOnce();
  });

  it("stays open on a backdrop click when that is turned off", async () => {
    const { view, onclose } = renderModal({ closeOnBackdropClick: false });
    await fireEvent.click(view.getByTestId("modal-backdrop"));
    expect(onclose).not.toHaveBeenCalled();
  });

  it("stays open on a click inside the dialog", async () => {
    const { view, onclose } = renderModal();
    await fireEvent.click(view.getByTestId("modal-content"));
    expect(onclose).not.toHaveBeenCalled();
  });

  it("closes on Escape wherever focus is", async () => {
    const { onclose } = renderModal();
    await fireEvent.keyDown(document.body, { key: "Escape" });
    expect(onclose).toHaveBeenCalledOnce();
  });

  it("stays open on an Escape something inside already handled", async () => {
    const { onclose } = renderModal();
    const handle = (event: Event) => event.preventDefault();
    document.body.addEventListener("keydown", handle);
    await fireEvent.keyDown(document.body, { key: "Escape", cancelable: true });
    document.body.removeEventListener("keydown", handle);
    expect(onclose).not.toHaveBeenCalled();
  });

  it("stays open on other keys", async () => {
    const { onclose } = renderModal();
    await fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onclose).not.toHaveBeenCalled();
  });

  it("closes from its close button", async () => {
    const { view, onclose } = renderModal();
    await fireEvent.click(view.getByTestId("modal-close"));
    expect(onclose).toHaveBeenCalledOnce();
  });

  it("hides the close button when asked", () => {
    const { view } = renderModal({ showCloseButton: false });
    expect(view.queryByTestId("modal-close")).toBeNull();
  });

  it.each(["sm", "md", "lg"] as const)("takes the %s size", (size) => {
    const { view } = renderModal({ size });
    expect(view.getByTestId("modal-dialog").dataset.size).toBe(size);
  });

  it("is medium by default", () => {
    const { view } = renderModal();
    expect(view.getByTestId("modal-dialog").dataset.size).toBe("md");
  });

  it("is padded by default", () => {
    const { view } = renderModal();
    expect(view.getByTestId("modal-dialog").dataset.padded).toBe("true");
  });

  it("drops its padding when asked", () => {
    const { view } = renderModal({ padded: false });
    expect(view.getByTestId("modal-dialog").dataset.padded).toBe("false");
  });

  it("uses the given test ID for its parts", () => {
    const { view } = renderModal({ testId: "chart" });
    expect(view.queryByTestId("chart-backdrop")).not.toBeNull();
    expect(view.queryByTestId("chart-dialog")).not.toBeNull();
    expect(view.queryByTestId("chart-close")).not.toBeNull();
    expect(view.queryByTestId("modal-backdrop")).toBeNull();
  });
});
