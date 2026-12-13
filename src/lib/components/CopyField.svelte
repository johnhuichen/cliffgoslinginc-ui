<script lang="ts">
  // A read-only value with a button that copies it and shows a check for a moment.
  import { onDestroy } from "svelte";

  let {
    value,
    "aria-label": ariaLabel = "Copy",
    class: extraClass = "",
    testId = "copy-field",
  }: {
    value: string;
    /** The copy button's accessible name; it reads "Copied" while the check shows. */
    "aria-label"?: string;
    /** Appended to the box's own classes, for layout such as `w-full`. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-value` and `<testId>-button`. */
    testId?: string;
  } = $props();

  const COPIED_MS = 2000;

  let copied = $state(false);
  let copiedTimer: ReturnType<typeof setTimeout> | undefined;

  onDestroy(() => clearTimeout(copiedTimer));

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // The browser refused clipboard access. The value stays selectable.
      return;
    }
    copied = true;
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (copied = false), COPIED_MS);
  }
</script>

<div
  class="flex items-stretch overflow-hidden rounded-lg border border-border bg-white shadow-sm {extraClass}"
  data-testid={testId}
>
  <span
    class="min-w-0 flex-1 truncate px-3 py-2 font-mono text-sm text-slate-900 select-all"
    data-testid="{testId}-value"
  >
    {value}
  </span>
  <button
    type="button"
    aria-label={copied ? "Copied" : ariaLabel}
    onclick={copy}
    class="shrink-0 cursor-pointer border-l border-border px-3 text-muted transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
    data-testid="{testId}-button"
    data-copied={copied}
  >
    <i
      class={copied
        ? "fa-solid fa-check text-success"
        : "fa-solid fa-clipboard"}
      aria-hidden="true"
    ></i>
  </button>
</div>
