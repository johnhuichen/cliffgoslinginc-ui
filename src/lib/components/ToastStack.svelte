<script lang="ts">
  import { fly } from "svelte/transition";

  import type { ToastStore, ToastType } from "../toastStore.svelte";
  import IconButton from "./IconButton.svelte";

  let {
    store,
    class: extraClass = "",
    testId = "toast-stack",
  }: {
    store: ToastStore;
    /** Appended to the stack's own classes. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-card`, `-message` and `-dismiss`. */
    testId?: string;
  } = $props();

  const typeClasses: Record<ToastType, string> = {
    info: "border-green-700 bg-green-600",
    warning: "border-amber-600 bg-amber-500",
    error: "border-danger-border bg-danger",
  };
</script>

{#if store.toasts.length > 0}
  <div
    class="fixed right-4 bottom-4 z-50 w-80 {extraClass}"
    data-testid={testId}
  >
    {#each store.toasts as toast, index (toast.id)}
      <div
        role={toast.type === "error" ? "alert" : "status"}
        class="absolute right-0 bottom-0 w-full rounded-lg border p-4 text-white {typeClasses[
          toast.type
        ]}"
        style:transform={`translate(-${index * 6}px, ${index * 6}px)`}
        style:z-index={store.toasts.length - index}
        style:box-shadow={`0 4px 12px rgba(0,0,0,${Math.max(0.05, 0.3 - index * 0.05).toFixed(2)})`}
        style:transition="transform 200ms ease"
        in:fly={{ x: 320, duration: 250 }}
        data-type={toast.type}
        data-testid="{testId}-card"
      >
        <IconButton
          icon="fa-xmark"
          aria-label="Dismiss"
          iconClass="text-white"
          class="absolute top-2 right-2"
          onclick={() => store.dismiss(toast.id)}
          testId="{testId}-dismiss"
        />
        <p class="pr-6 text-sm" data-testid="{testId}-message">
          {toast.message}
        </p>
      </div>
    {/each}
  </div>
{/if}
