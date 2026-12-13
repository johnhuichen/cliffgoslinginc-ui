<script lang="ts">
  // A tab bar with a panel per tab. As in a native radio group, Tab reaches only the selected tab,
  // and the arrow keys, Home and End move the selection, wrapping at either end.
  import type { TabItem } from "./Tabs.types";

  let {
    items,
    value = $bindable(),
    class: extraClass = "",
    testId = "tabs",
  }: {
    items: TabItem[];
    /** The selected tab's id; the first tab is selected while it matches none. */
    value?: string;
    /** Appended to the wrapper's own classes, for layout such as `mt-4`. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-tablist`, `-tab` and `-panel`. */
    testId?: string;
  } = $props();

  const uid = $props.id();
  let buttons: HTMLButtonElement[] = $state([]);

  const selectedIndex = $derived(
    Math.max(
      items.findIndex((item) => item.id === value),
      0,
    ),
  );

  function select(index: number) {
    value = items[index].id;
    buttons[index].focus();
  }

  function handleKeydown(event: KeyboardEvent, index: number) {
    const last = items.length - 1;
    const targets: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
  }
</script>

<div class={extraClass} data-testid={testId}>
  <div
    role="tablist"
    class="flex gap-1 border-b border-border-subtle"
    data-testid="{testId}-tablist"
  >
    {#each items as item, index (item.id)}
      {@const selected = index === selectedIndex}
      <button
        bind:this={buttons[index]}
        type="button"
        role="tab"
        id="{uid}-tab-{index}"
        aria-selected={selected}
        aria-controls="{uid}-panel-{index}"
        tabindex={selected ? 0 : -1}
        onclick={() => select(index)}
        onkeydown={(event) => handleKeydown(event, index)}
        class="-mb-px cursor-pointer border-b-2 px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary {selected
          ? 'border-primary text-primary'
          : 'border-transparent text-muted hover:text-slate-700'}"
        data-testid="{testId}-tab"
      >
        {item.label}
      </button>
    {/each}
  </div>
  {#each items as item, index (item.id)}
    <div
      role="tabpanel"
      id="{uid}-panel-{index}"
      aria-labelledby="{uid}-tab-{index}"
      tabindex="0"
      hidden={index !== selectedIndex}
      class="pt-4 text-sm text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      data-testid="{testId}-panel"
    >
      {@render item.content()}
    </div>
  {/each}
</div>
