<script lang="ts">
  let {
    label,
    checked,
    onchange,
    disabled = false,
    class: extraClass = "",
    testId = "switch",
  }: {
    label: string;
    checked: boolean;
    onchange: (checked: boolean) => void;
    disabled?: boolean;
    /** Appended to the switch's own classes, for layout such as `ml-2`. */
    class?: string;
    testId?: string;
  } = $props();
</script>

<button
  type="button"
  role="switch"
  aria-checked={checked}
  {disabled}
  onclick={() => onchange(!checked)}
  class="inline-flex cursor-pointer items-center gap-2 rounded text-sm text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 {extraClass}"
  data-testid={testId}
>
  <span
    class="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors {checked
      ? 'border-primary-border bg-primary'
      : 'border-border bg-slate-200'}"
    aria-hidden="true"
  >
    <span
      class="absolute left-0.5 size-3.5 rounded-full bg-white shadow-sm transition-transform {checked
        ? 'translate-x-4'
        : ''}"
    ></span>
  </span>
  {label}
</button>
