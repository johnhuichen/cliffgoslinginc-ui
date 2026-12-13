<script lang="ts">
  // A trigger that opens a menu of actions and links below it, in a Popover. Opening focuses the
  // first item, and the arrow keys, Home and End move between items. Choosing an item, a click
  // outside, Escape or Tab closes the menu, and focus goes back to the trigger if it was in the menu.
  import { untrack, type Snippet } from "svelte";

  import type { MenuItem, MenuTrigger } from "./DropdownMenu.types";
  import Popover from "./Popover.svelte";

  let {
    trigger: menuTrigger,
    items,
    class: extraClass = "",
    testId = "dropdown-menu",
  }: {
    /** The button that opens the menu. Spread the attributes it gets on it. */
    trigger: Snippet<[MenuTrigger]>;
    items: MenuItem[];
    /** Appended to the trigger wrapper's classes, for layout such as `ml-auto`. */
    class?: string;
    /**
     * Prefix of the parts' test IDs: `<testId>-menu` and `-item`, and Popover's `-trigger` and
     * `-content`.
     */
    testId?: string;
  } = $props();

  const uid = $props.id();
  const triggerId = `${uid}-trigger`;
  const menuId = `${uid}-menu`;

  let open = $state(false);
  let itemElements: HTMLElement[] = $state([]);

  /** The indexes of the items that can be chosen, which the keys move between. */
  const enabled = $derived(
    items.flatMap((item, index) => (item.disabled ? [] : [index])),
  );

  function choose(item: MenuItem) {
    item.onselect?.();
    open = false;
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Tab") {
      open = false;
      return;
    }
    if (enabled.length === 0) return;
    const current = enabled.indexOf(
      itemElements.indexOf(document.activeElement as HTMLElement),
    );
    const last = enabled.length - 1;
    const targets: Record<string, number> = {
      ArrowDown: current === last ? 0 : current + 1,
      ArrowUp: current <= 0 ? last : current - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    itemElements[enabled[target]].focus();
  }

  $effect(() => {
    if (!open) return;
    untrack(() => itemElements[enabled[0]]?.focus());
    return () => {
      // The menu is gone by now, so focus that was in it is on the body.
      const focused = document.activeElement;
      if (!focused || focused === document.body)
        document.getElementById(triggerId)?.focus();
    };
  });

  const itemClass =
    "flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 outline-none hover:bg-slate-100 focus:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent";
</script>

{#snippet itemContent(item: MenuItem)}
  {#if item.icon}
    <i
      class="fa-solid {item.icon} w-4 text-center text-muted"
      aria-hidden="true"
    ></i>
  {/if}
  {item.label}
{/snippet}

<Popover bind:open placement="below" padded={false} class={extraClass} {testId}>
  {#snippet trigger({ open })}
    {@render menuTrigger({
      id: triggerId,
      "aria-haspopup": "menu",
      "aria-expanded": open,
      "aria-controls": open ? menuId : undefined,
    })}
  {/snippet}
  <div
    role="menu"
    id={menuId}
    aria-labelledby={triggerId}
    tabindex="-1"
    onkeydown={handleKeydown}
    class="flex min-w-40 flex-col py-1"
    data-testid="{testId}-menu"
  >
    {#each items as item, index (index)}
      {#if item.href !== undefined && !item.disabled}
        <!-- eslint-disable svelte/no-navigation-without-resolve -- callers pass a resolved href -->
        <a
          bind:this={itemElements[index]}
          role="menuitem"
          tabindex="-1"
          href={item.href}
          onclick={() => choose(item)}
          class={itemClass}
          data-testid="{testId}-item"
        >
          {@render itemContent(item)}
        </a>
        <!-- eslint-enable svelte/no-navigation-without-resolve -->
      {:else}
        <button
          bind:this={itemElements[index]}
          type="button"
          role="menuitem"
          tabindex="-1"
          disabled={item.disabled}
          onclick={() => choose(item)}
          class={itemClass}
          data-testid="{testId}-item"
        >
          {@render itemContent(item)}
        </button>
      {/if}
    {/each}
  </div>
</Popover>
