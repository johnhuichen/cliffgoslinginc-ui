<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  let {
    icon,
    "aria-label": ariaLabel,
    class: extraClass = "",
    iconClass = "",
    testId = "icon-button",
    ...rest
  }: Omit<HTMLButtonAttributes, "class" | "children" | "aria-label"> & {
    /** A Font Awesome solid icon, such as `fa-xmark`. */
    icon: string;
    /** Required: the button has no text, so this is its accessible name. */
    "aria-label": string;
    /** Appended to the button's own classes, for layout such as `ml-2`. */
    class?: string;
    /** Appended to the icon's classes, such as a colour that differs from the muted default. */
    iconClass?: string;
    testId?: string;
  } = $props();
</script>

<button
  type="button"
  aria-label={ariaLabel}
  class="inline-flex cursor-pointer items-center justify-center rounded-lg p-1 text-muted transition-colors hover:bg-slate-900/5 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 {extraClass}"
  data-testid={testId}
  {...rest}
>
  <i class="fa-solid {icon} {iconClass}" aria-hidden="true"></i>
</button>
