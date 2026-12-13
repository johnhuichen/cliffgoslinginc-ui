<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";

  let {
    value = $bindable(),
    class: extraClass = "",
    testId = "text-input",
    ref = $bindable(),
    ...rest
  }: Omit<HTMLInputAttributes, "class" | "value"> & {
    value?: string;
    /** Appended to the input's own classes, for layout such as `w-full`. */
    class?: string;
    testId?: string;
    /** The rendered element. */
    ref?: HTMLInputElement;
  } = $props();
</script>

<input
  bind:this={ref}
  bind:value
  class="rounded-lg border border-border bg-white px-3 py-2 text-sm font-normal text-slate-900 shadow-sm transition-colors focus:border-primary focus:outline-2 focus:outline-offset-0 focus:outline-primary/20 disabled:cursor-not-allowed disabled:opacity-50 {extraClass}"
  data-testid={testId}
  {...rest}
/>
