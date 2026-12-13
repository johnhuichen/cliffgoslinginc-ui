<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  import type { ButtonSize, ButtonVariant } from "./Button.types";

  let {
    variant = "primary",
    size = "md",
    href,
    class: extraClass = "",
    testId = "button",
    ref = $bindable(),
    children,
    ...rest
  }: Omit<HTMLButtonAttributes, "class" | "children"> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Renders an `<a>` styled as the button. */
    href?: string;
    /** Appended to the button's own classes, for layout such as `mt-4`. */
    class?: string;
    testId?: string;
    /** The rendered element. */
    ref?: HTMLElement;
    children: Snippet;
  } = $props();

  const base =
    "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border font-semibold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      "border-primary-border bg-primary text-white hover:bg-primary-hover focus-visible:outline-primary disabled:hover:bg-primary",
    secondary:
      "border-border bg-white text-slate-700 hover:bg-slate-100 focus-visible:outline-primary disabled:hover:bg-white",
    danger:
      "border-danger-border bg-danger text-white hover:bg-danger-hover focus-visible:outline-danger disabled:hover:bg-danger",
  };

  const sizeClasses: Record<ButtonSize, string> = {
    md: "px-4 py-2 text-sm",
    sm: "px-3 py-1 text-xs",
  };

  const classes = $derived(
    `${base} ${variantClasses[variant]} ${sizeClasses[size]} ${extraClass}`.trim(),
  );
</script>

{#if href !== undefined}
  <!-- eslint-disable svelte/no-navigation-without-resolve -- callers pass a resolved href -->
  <a
    bind:this={ref}
    {href}
    class={classes}
    data-testid={testId}
    data-variant={variant}
    data-size={size}
    {...rest as Record<string, unknown>}
  >
    {@render children()}
  </a>
  <!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
  <button
    bind:this={ref}
    class={classes}
    data-testid={testId}
    data-variant={variant}
    data-size={size}
    {...rest}
  >
    {@render children()}
  </button>
{/if}
