<script lang="ts">
  import type { Snippet } from "svelte";

  import Button from "./Button.svelte";
  import type { ButtonVariant } from "./Button.types";
  import Modal from "./Modal.svelte";

  let {
    message,
    confirmLabel = "Confirm",
    confirmVariant = "danger",
    cancelLabel = "Cancel",
    onconfirm,
    oncancel,
    class: extraClass = "",
    testId = "confirm-modal",
    children,
  }: {
    message: string;
    /** One word, such as "Delete" or "Send". */
    confirmLabel?: string;
    confirmVariant?: ButtonVariant;
    cancelLabel?: string;
    onconfirm: () => void;
    /** Also called on Escape and a backdrop click. */
    oncancel: () => void;
    /** Appended to the dialog's own classes. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-form`, `-confirm`, `-cancel`, and Modal's. */
    testId?: string;
    /** Extra content below the message, such as an input. */
    children?: Snippet;
  } = $props();

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    onconfirm();
  }
</script>

<Modal
  onclose={oncancel}
  showCloseButton={false}
  size="sm"
  class={extraClass}
  {testId}
>
  <!-- A form, so Enter in an input confirms. -->
  <form onsubmit={handleSubmit} data-testid="{testId}-form">
    <p class="text-sm text-slate-700">{message}</p>
    {#if children}
      <div class="mt-4">
        {@render children()}
      </div>
    {/if}
    <div class="mt-6 flex gap-2">
      <Button
        type="submit"
        variant={confirmVariant}
        size="sm"
        testId="{testId}-confirm"
      >
        {confirmLabel}
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onclick={oncancel}
        testId="{testId}-cancel"
      >
        {cancelLabel}
      </Button>
    </div>
  </form>
</Modal>
