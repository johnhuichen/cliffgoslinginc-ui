<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";

  import { inputClasses } from "./inputClasses";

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
  class="{inputClasses} {extraClass}"
  data-testid={testId}
  {...rest}
/>
