<script lang="ts">
  // A bordered container for a block of content, with an optional header and footer.
  import type { Snippet } from "svelte";

  let {
    header,
    footer,
    class: extraClass = "",
    testId = "card",
    children,
  }: {
    /** Shown above the body, separated by a border, such as a title and actions. */
    header?: Snippet;
    /** Shown below the body on a shaded strip, such as buttons or a summary. */
    footer?: Snippet;
    /** Appended to the card's own classes, for layout such as `w-80`. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-header`, `-body` and `-footer`. */
    testId?: string;
    children: Snippet;
  } = $props();
</script>

<div
  class="overflow-hidden rounded-xl border border-border-subtle bg-white shadow-sm {extraClass}"
  data-testid={testId}
>
  {#if header}
    <div
      class="flex items-center gap-2 border-b border-border-subtle px-5 py-3 font-semibold text-slate-900"
      data-testid="{testId}-header"
    >
      {@render header()}
    </div>
  {/if}
  <div class="px-5 py-4 text-sm text-slate-700" data-testid="{testId}-body">
    {@render children()}
  </div>
  {#if footer}
    <div
      class="flex items-center gap-2 border-t border-border-subtle bg-slate-50 px-5 py-3 text-sm"
      data-testid="{testId}-footer"
    >
      {@render footer()}
    </div>
  {/if}
</div>
