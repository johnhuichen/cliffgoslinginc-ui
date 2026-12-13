<script lang="ts">
  import { onMount } from "svelte";
  import type { HTMLSelectAttributes } from "svelte/elements";

  import { inputClasses } from "./inputClasses";
  import type { SelectOption } from "./Select.types";

  let {
    options,
    value = $bindable(),
    placeholder,
    onchange,
    class: extraClass = "",
    testId = "select",
    ref = $bindable(),
    ...rest
  }: Omit<HTMLSelectAttributes, "class" | "value" | "children"> & {
    options: SelectOption[];
    value?: string;
    /** Shown, and not selectable, while `value` is `""`. */
    placeholder?: string;
    /** Appended to the wrapper's classes, for layout such as `w-full`. */
    class?: string;
    /** The select's test ID, and the prefix of `<testId>-option` and `<testId>-placeholder`. */
    testId?: string;
    /** The rendered `<select>`. */
    ref?: HTMLSelectElement;
  } = $props();

  // Not `bind:value`: it reads the chosen option through `:checked`, which happy-dom doesn't
  // match on options, so the binding couldn't be tested.
  onMount(() => {
    // As `bind:value` does, an unset value takes the option the browser shows.
    value ??= ref?.value;
  });

  function handleChange(event: Event & { currentTarget: HTMLSelectElement }) {
    value = event.currentTarget.value;
    onchange?.(event);
  }
</script>

<!-- The native arrow differs per browser, so it's hidden and drawn as an icon. -->
<span class="relative inline-flex {extraClass}">
  <select
    bind:this={ref}
    {value}
    onchange={handleChange}
    class="{inputClasses} w-full cursor-pointer appearance-none pr-8"
    data-testid={testId}
    {...rest}
  >
    {#if placeholder !== undefined}
      <option value="" disabled data-testid="{testId}-placeholder">
        {placeholder}
      </option>
    {/if}
    {#each options as option (option.value)}
      <option
        value={option.value}
        disabled={option.disabled}
        data-testid="{testId}-option"
      >
        {option.label}
      </option>
    {/each}
  </select>
  <i
    class="fa-solid fa-chevron-down pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted"
    aria-hidden="true"
  ></i>
</span>
