<script lang="ts">
  // Collapsible sections, each a native <details> whose summary toggles it.
  import type { AccordionItem } from "./Accordion.types";

  let {
    items,
    single = false,
    open = $bindable([]),
    class: extraClass = "",
    testId = "accordion",
  }: {
    items: AccordionItem[];
    /** Opening a section closes the others. */
    single?: boolean;
    /** The ids of the open sections. */
    open?: string[];
    /** Appended to the accordion's own classes, for layout such as `mt-4`. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-item`, `-summary` and `-content`. */
    testId?: string;
  } = $props();

  // Also fires when `open` closes a section, which then already matches it.
  function handleToggle(event: Event, id: string) {
    const isOpen = (event.currentTarget as HTMLDetailsElement).open;
    if (isOpen === open.includes(id)) return;
    if (!isOpen) open = open.filter((openId) => openId !== id);
    else open = single ? [id] : [...open, id];
  }
</script>

<div
  class="divide-y divide-border-subtle overflow-hidden rounded-lg border border-border-subtle bg-white {extraClass}"
  data-testid={testId}
>
  {#each items as item (item.id)}
    <details
      open={open.includes(item.id)}
      ontoggle={(event) => handleToggle(event, item.id)}
      class="group"
      data-testid="{testId}-item"
    >
      <summary
        class="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors select-none hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden"
        data-testid="{testId}-summary"
      >
        <i
          class="fa-solid fa-chevron-right w-3 text-xs text-muted transition-transform group-open:rotate-90"
          aria-hidden="true"
        ></i>
        {item.title}
      </summary>
      <div
        class="px-4 pt-1 pb-3 pl-9 text-sm text-slate-700"
        data-testid="{testId}-content"
      >
        {@render item.content()}
      </div>
    </details>
  {/each}
</div>
