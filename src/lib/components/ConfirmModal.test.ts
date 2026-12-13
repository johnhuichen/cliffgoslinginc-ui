import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";

import ConfirmModal from "./ConfirmModal.svelte";

function renderModal(props: Record<string, unknown> = {}) {
  const onconfirm = vi.fn();
  const oncancel = vi.fn();
  const view = render(ConfirmModal, {
    message: "Delete this card?",
    onconfirm,
    oncancel,
    ...props,
  });
  return { view, onconfirm, oncancel };
}

const emailInput = createRawSnippet(() => ({
  render: () => `<input type="email" data-testid="email" />`,
}));

describe("ConfirmModal", () => {
  it("confirms from the confirm button", async () => {
    const { view, onconfirm, oncancel } = renderModal();
    await fireEvent.click(view.getByTestId("confirm-modal-confirm"));
    expect(onconfirm).toHaveBeenCalledOnce();
    expect(oncancel).not.toHaveBeenCalled();
  });

  it("cancels from the cancel button", async () => {
    const { view, onconfirm, oncancel } = renderModal();
    await fireEvent.click(view.getByTestId("confirm-modal-cancel"));
    expect(oncancel).toHaveBeenCalledOnce();
    expect(onconfirm).not.toHaveBeenCalled();
  });

  it("cancels on a backdrop click", async () => {
    const { view, oncancel } = renderModal();
    await fireEvent.click(view.getByTestId("confirm-modal-backdrop"));
    expect(oncancel).toHaveBeenCalledOnce();
  });

  it("cancels on Escape", async () => {
    const { oncancel } = renderModal();
    await fireEvent.keyDown(document.body, { key: "Escape" });
    expect(oncancel).toHaveBeenCalledOnce();
  });

  it("confirms when its form is submitted, as Enter in an input does", async () => {
    const { view, onconfirm } = renderModal({ children: emailInput });
    const input = view.getByTestId("email");
    const form = view.getByTestId("confirm-modal-form");
    expect(form.contains(input)).toBe(true);
    const submitted = await fireEvent.submit(form);
    expect(onconfirm).toHaveBeenCalledOnce();
    // Not cancelled, the page would navigate away.
    expect(submitted).toBe(false);
  });

  it("puts the confirm button first and Cancel second, below the content", () => {
    const { view } = renderModal({ children: emailInput });
    const input = view.getByTestId("email");
    const confirm = view.getByTestId("confirm-modal-confirm");
    const cancel = view.getByTestId("confirm-modal-cancel");
    const follows = (a: Node, b: Node) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(input, confirm)).toBe(true);
    expect(follows(confirm, cancel)).toBe(true);
  });

  it("only the confirm button submits the form", () => {
    const { view } = renderModal();
    expect(view.getByTestId("confirm-modal-confirm").getAttribute("type")).toBe(
      "submit",
    );
    expect(view.getByTestId("confirm-modal-cancel").getAttribute("type")).toBe(
      "button",
    );
  });

  it("makes the confirm button danger by default", () => {
    const { view } = renderModal();
    expect(view.getByTestId("confirm-modal-confirm").dataset.variant).toBe(
      "danger",
    );
  });

  it("takes the confirm button's variant", () => {
    const { view } = renderModal({ confirmVariant: "primary" });
    expect(view.getByTestId("confirm-modal-confirm").dataset.variant).toBe(
      "primary",
    );
  });

  it("uses the given test ID for its parts", () => {
    const { view } = renderModal({ testId: "delete-board" });
    expect(view.queryByTestId("delete-board-backdrop")).not.toBeNull();
    expect(view.queryByTestId("delete-board-form")).not.toBeNull();
    expect(view.queryByTestId("delete-board-confirm")).not.toBeNull();
    expect(view.queryByTestId("delete-board-cancel")).not.toBeNull();
    expect(view.queryByTestId("confirm-modal-form")).toBeNull();
  });
});
