<script lang="ts">
  let {
    label,
    checked,
    onchange,
    class: extraClass = "",
    testId = "checkbox",
  }: {
    label: string;
    checked: boolean;
    onchange: (checked: boolean) => void;
    /** Appended to the checkbox's own classes, for layout such as `ml-2`. */
    class?: string;
    testId?: string;
  } = $props();
</script>

<button
  type="button"
  role="checkbox"
  aria-checked={checked}
  onclick={() => onchange(!checked)}
  class="inline-flex cursor-pointer items-center gap-1.5 rounded text-sm text-slate-700 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary {extraClass}"
  data-testid={testId}
>
  <!-- The free Font Awesome set has an empty square only in the regular style. -->
  <i
    class={checked
      ? "fa-solid fa-square-check text-primary"
      : "fa-regular fa-square"}
    aria-hidden="true"
  ></i>
  {label}
</button>
