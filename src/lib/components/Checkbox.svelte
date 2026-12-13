<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  let {
    label,
    checked,
    onchange,
    class: extraClass = "",
    testId = "checkbox",
    "aria-labelledby": labelledBy,
    ...rest
  }: Pick<
    HTMLButtonAttributes,
    "id" | "aria-labelledby" | "aria-describedby" | "aria-invalid"
  > & {
    label: string;
    checked: boolean;
    onchange: (checked: boolean) => void;
    /** Appended to the checkbox's own classes, for layout such as `ml-2`. */
    class?: string;
    /** The checkbox's test ID; its text's is `<testId>-label`. */
    testId?: string;
  } = $props();

  const uid = $props.id();
  const labelId = `${uid}-label`;
</script>

<!-- An outer label, such as Field's, names the button instead of its text, so the text's id is
     added to `aria-labelledby` to keep both in the name. -->
<button
  type="button"
  role="checkbox"
  aria-checked={checked}
  aria-labelledby={labelledBy ? `${labelledBy} ${labelId}` : undefined}
  onclick={() => onchange(!checked)}
  class="inline-flex cursor-pointer items-center gap-1.5 rounded text-sm text-slate-700 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-invalid:text-danger {extraClass}"
  data-testid={testId}
  {...rest}
>
  <!-- The free Font Awesome set has an empty square only in the regular style. -->
  <i
    class={checked
      ? "fa-solid fa-square-check text-primary"
      : "fa-regular fa-square"}
    aria-hidden="true"
  ></i>
  <span id={labelId} data-testid="{testId}-label">{label}</span>
</button>
