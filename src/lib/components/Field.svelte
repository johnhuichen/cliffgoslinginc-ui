<script lang="ts">
  // A label, an optional hint and an optional error around one input, linked for screen readers.
  import type { Snippet } from "svelte";

  import type { FieldControl } from "./Field.types";

  let {
    label,
    hint,
    error,
    class: extraClass = "",
    testId = "field",
    children,
  }: {
    label: string;
    hint?: string;
    /** Shown below the input, which is then marked invalid. */
    error?: string;
    /** Appended to the field's own classes, for layout such as `w-80`. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-label`, `<testId>-hint` and `<testId>-error`. */
    testId?: string;
    /** Renders the input with the given attributes spread on it: `<TextInput {...control} />`. */
    children: Snippet<[FieldControl]>;
  } = $props();

  const uid = $props.id();
  const inputId = `${uid}-input`;
  const labelId = `${uid}-label`;
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;

  const control: FieldControl = $derived({
    id: inputId,
    "aria-labelledby": labelId,
    "aria-describedby":
      [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined,
    "aria-invalid": error ? true : undefined,
  });
</script>

<div class="flex flex-col gap-1 {extraClass}" data-testid={testId}>
  <label
    id={labelId}
    for={inputId}
    class="text-sm font-medium text-slate-700"
    data-testid="{testId}-label"
  >
    {label}
  </label>
  {@render children(control)}
  {#if hint}
    <p id={hintId} class="text-xs text-muted" data-testid="{testId}-hint">
      {hint}
    </p>
  {/if}
  {#if error}
    <p id={errorId} class="text-xs text-danger" data-testid="{testId}-error">
      {error}
    </p>
  {/if}
</div>
