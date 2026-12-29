<script lang="ts">
  // A small "i" button that opens help text beside it on click. Unlike Tooltip, which labels an
  // element on hover and focus, the help stays open until a click outside or Escape, so it can be
  // long and hold links.
  import type { Snippet } from "svelte";

  import Popover from "./Popover.svelte";

  let {
    "aria-label": ariaLabel = "Help",
    class: extraClass = "",
    testId = "help-tooltip",
    children,
  }: {
    "aria-label"?: string;
    /** Appended to the trigger wrapper's classes, for layout such as `ml-1`. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-button`, and Popover's `-trigger` and `-content`. */
    testId?: string;
    /** The help text. */
    children: Snippet;
  } = $props();
</script>

<Popover class={extraClass} contentClass="max-w-[500px] min-w-[300px]" {testId}>
  {#snippet trigger({ open })}
    <button
      type="button"
      aria-label={ariaLabel}
      aria-expanded={open}
      class="aspect-square w-4 cursor-pointer rounded-full border border-border bg-slate-100 font-serif text-[11px] leading-none font-semibold text-primary italic transition-colors hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      data-testid="{testId}-button"
    >
      i
    </button>
  {/snippet}
  {@render children()}
</Popover>
