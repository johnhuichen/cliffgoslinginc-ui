<script lang="ts">
  import type { Snippet } from "svelte";

  import IconButton from "./IconButton.svelte";
  import type { ModalSize } from "./Modal.types";

  let {
    onclose,
    closeOnBackdropClick = true,
    showCloseButton = true,
    size = "md",
    padded = true,
    class: extraClass = "",
    testId = "modal",
    children,
  }: {
    /** Called on Escape, the close button and, unless turned off, a backdrop click. */
    onclose: () => void;
    closeOnBackdropClick?: boolean;
    showCloseButton?: boolean;
    size?: ModalSize;
    /** Off for content that draws its own edge-to-edge parts, such as a header with a border. */
    padded?: boolean;
    /** Appended to the dialog's own classes. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-backdrop`, `-dialog` and `-close`. */
    testId?: string;
    children: Snippet;
  } = $props();

  const sizeClasses: Record<ModalSize, string> = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
  };

  // On the window rather than the backdrop, so Escape works wherever focus is. An Escape that
  // something inside already handled, such as a Textarea's cancel, leaves the modal open.
  function handleWindowKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && !event.defaultPrevented) onclose();
  }
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<!-- Escape is handled on the window. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
  class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-6"
  onclick={() => {
    if (closeOnBackdropClick) onclose();
  }}
  data-testid="{testId}-backdrop"
>
  <div
    class="relative max-h-full w-full overflow-auto rounded-xl border border-border-subtle bg-white shadow-xl {sizeClasses[
      size
    ]} {padded ? 'p-6' : ''} {extraClass}"
    onclick={(event) => event.stopPropagation()}
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    data-testid="{testId}-dialog"
    data-size={size}
    data-padded={padded}
  >
    {#if showCloseButton}
      <IconButton
        icon="fa-xmark"
        aria-label="Close"
        onclick={onclose}
        class="absolute top-3 right-3"
        testId="{testId}-close"
      />
    {/if}
    {@render children()}
  </div>
</div>
