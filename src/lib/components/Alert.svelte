<script lang="ts">
  // A message box shown in the page's flow, such as a notice above a form. For a message that
  // pops up and goes away by itself, use a ToastStore instead.
  import type { Snippet } from "svelte";

  import type { AlertVariant } from "./Alert.types";
  import IconButton from "./IconButton.svelte";

  let {
    variant = "info",
    title,
    ondismiss,
    class: extraClass = "",
    testId = "alert",
    children,
  }: {
    variant?: AlertVariant;
    /** Shown in bold above the message. */
    title?: string;
    /** Shows a × button that calls this; the caller removes the alert. */
    ondismiss?: () => void;
    /** Appended to the alert's own classes, for layout such as `mb-4`. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-title` and `-dismiss`. */
    testId?: string;
    /** The message. */
    children: Snippet;
  } = $props();

  const variantClasses: Record<AlertVariant, string> = {
    info: "border-primary/30 bg-primary/5",
    success: "border-success/30 bg-success/5",
    warning: "border-warning/40 bg-warning/10",
    danger: "border-danger/30 bg-danger/5",
  };

  const icons: Record<AlertVariant, string> = {
    info: "fa-circle-info text-primary",
    success: "fa-circle-check text-success",
    warning: "fa-triangle-exclamation text-warning",
    danger: "fa-circle-exclamation text-danger",
  };
</script>

<!-- Only a danger alert interrupts a screen reader, as ToastStack's error toasts do. -->
<div
  role={variant === "danger" ? "alert" : "status"}
  class="flex items-start gap-3 rounded-lg border p-4 text-sm text-slate-700 {variantClasses[
    variant
  ]} {extraClass}"
  data-testid={testId}
  data-variant={variant}
>
  <i class="fa-solid {icons[variant]} mt-0.5" aria-hidden="true"></i>
  <div class="min-w-0 flex-1">
    {#if title}
      <p class="mb-1 font-semibold text-slate-900" data-testid="{testId}-title">
        {title}
      </p>
    {/if}
    {@render children()}
  </div>
  {#if ondismiss}
    <IconButton
      icon="fa-xmark"
      aria-label="Dismiss"
      class="-my-1 -mr-1"
      onclick={ondismiss}
      testId="{testId}-dismiss"
    />
  {/if}
</div>
