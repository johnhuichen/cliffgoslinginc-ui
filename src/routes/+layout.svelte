<script lang="ts">
  import "../app.css";
  import type { Snippet } from "svelte";

  let { children }: { children: Snippet } = $props();
</script>

<svelte:head>
  <title>@cliffgoslinginc/ui demo</title>
</svelte:head>

<div class="min-h-screen text-slate-900 antialiased">
  {@render children()}
</div>
