<script lang="ts">
  let {
    class: className = "",
    testId = "spinner",
  }: {
    /** Wraps the spinner in a `<div>` with these classes, for layout such as `py-8`. */
    class?: string;
    testId?: string;
  } = $props();
</script>

{#snippet spinner()}
  <div
    role="status"
    class="flex h-10 w-10 items-center justify-center"
    data-testid={testId}
  >
    <div
      class="m-1 h-8 w-8 animate-[loading_1s_cubic-bezier(0.5,0,0.5,1)_infinite] rounded-full border-6 border-solid border-t-slate-300 border-r-slate-300 border-b-slate-300 border-l-transparent"
    ></div>
  </div>
{/snippet}

{#if className}
  <div class={className}>
    {@render spinner()}
  </div>
{:else}
  {@render spinner()}
{/if}
