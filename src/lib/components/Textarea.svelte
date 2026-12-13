<script lang="ts">
  import type { HTMLTextareaAttributes } from "svelte/elements";

  import { inputClasses } from "./inputClasses";

  let {
    value = $bindable(),
    onsubmit,
    oncancel,
    onkeydown,
    class: extraClass = "",
    testId = "textarea",
    ref = $bindable(),
    ...rest
  }: Omit<
    HTMLTextareaAttributes,
    "class" | "value" | "onsubmit" | "oncancel"
  > & {
    value?: string;
    /** Called on Ctrl+Enter or Cmd+Enter. Plain Enter always starts a new line. */
    onsubmit?: () => void;
    /** Called on Escape. */
    oncancel?: () => void;
    /** Appended to the textarea's own classes, for layout such as `w-full`. */
    class?: string;
    testId?: string;
    /** The rendered element. */
    ref?: HTMLTextAreaElement;
  } = $props();

  function handleKeydown(
    event: KeyboardEvent & { currentTarget: HTMLTextAreaElement },
  ) {
    onkeydown?.(event);
    // Enter also confirms a word in an input method, so leave composing keys alone.
    if (event.isComposing) return;
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && onsubmit) {
      event.preventDefault();
      onsubmit();
    } else if (event.key === "Escape" && oncancel) {
      event.preventDefault();
      oncancel();
    }
  }
</script>

<textarea
  bind:this={ref}
  bind:value
  onkeydown={handleKeydown}
  class="{inputClasses} {extraClass}"
  data-testid={testId}
  {...rest}></textarea>
