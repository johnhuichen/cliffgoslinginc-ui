<script lang="ts">
  // A small label such as a status or a count.
  import type { Snippet } from "svelte";

  import type { BadgeVariant } from "./Badge.types";

  let {
    variant = "neutral",
    class: extraClass = "",
    testId = "badge",
    children,
  }: {
    variant?: BadgeVariant;
    /** Appended to the badge's own classes, for layout such as `ml-2`. */
    class?: string;
    testId?: string;
    children: Snippet;
  } = $props();

  // A tint of the theme colour behind dark text, so every variant stays readable.
  const variantClasses: Record<BadgeVariant, string> = {
    neutral: "border-border bg-slate-100",
    primary: "border-primary/30 bg-primary/10",
    success: "border-success/30 bg-success/10",
    warning: "border-warning/40 bg-warning/15",
    danger: "border-danger/30 bg-danger/10",
  };
</script>

<span
  class="inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-slate-800 {variantClasses[
    variant
  ]} {extraClass}"
  data-testid={testId}
  data-variant={variant}
>
  {@render children()}
</span>
