<script lang="ts">
  // Renders a DropdownMenu with a button trigger and a button outside it, for DropdownMenu's tests.
  import DropdownMenu from "./DropdownMenu.svelte";
  import type { MenuItem } from "./DropdownMenu.types";

  let {
    items,
    class: extraClass,
    testId,
  }: { items: MenuItem[]; class?: string; testId?: string } = $props();
</script>

<DropdownMenu {items} class={extraClass} {testId}>
  {#snippet trigger(props)}
    <button type="button" {...props} data-testid="toggle">
      <span data-testid="toggle-icon">≡</span>
    </button>
  {/snippet}
</DropdownMenu>
<button type="button" data-testid="outside">Outside</button>
