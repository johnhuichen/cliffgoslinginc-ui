<script lang="ts">
  // A trigger that toggles content shown beside it. The content is rendered on `document.body`,
  // so a parent's `overflow` or stacking can't clip it.
  import type { Snippet } from "svelte";

  let {
    trigger,
    class: extraClass = "",
    contentClass = "",
    testId = "popover",
    children,
  }: {
    /** The element that toggles the popover, usually a button. Gets whether it is open. */
    trigger: Snippet<[{ open: boolean }]>;
    /** Appended to the trigger wrapper's classes, for layout such as `ml-1`. */
    class?: string;
    /** Appended to the content's classes, such as a width. */
    contentClass?: string;
    /** Prefix of the parts' test IDs: `<testId>-trigger` and `-content`. */
    testId?: string;
    children: Snippet;
  } = $props();

  let open = $state(false);
  let triggerElement: HTMLElement | undefined = $state();
  let contentElement: HTMLElement | undefined = $state();
  let position = $state("");

  const gap = 5;

  // Beside the trigger, on whichever side has more room, centred vertically.
  function updatePosition() {
    if (!triggerElement) return;
    const rect = triggerElement.getBoundingClientRect();
    const top = rect.top + rect.height / 2;
    position =
      rect.left + rect.width / 2 < window.innerWidth / 2
        ? `top:${top}px;left:${rect.right + gap}px`
        : `top:${top}px;right:${window.innerWidth - rect.left + gap}px`;
  }

  function toggle() {
    open = !open;
    if (open) updatePosition();
  }

  function handleWindowPointerdown(event: PointerEvent) {
    const target = event.target as Node;
    if (triggerElement?.contains(target) || contentElement?.contains(target))
      return;
    open = false;
  }

  // Registered in the capture phase and stopped, so an Escape that closes the popover doesn't also
  // reach a window listener such as a surrounding Modal's.
  function handleWindowKeydown(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    open = false;
  }

  $effect(() => {
    if (!open) return;
    window.addEventListener("resize", updatePosition);
    // Capture, so scrolling any scrollable ancestor moves the content too.
    window.addEventListener("scroll", updatePosition, true);
    // Capture, so content closes even if something stops the event's propagation.
    window.addEventListener("pointerdown", handleWindowPointerdown, true);
    window.addEventListener("keydown", handleWindowKeydown, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("pointerdown", handleWindowPointerdown, true);
      window.removeEventListener("keydown", handleWindowKeydown, true);
    };
  });

  function portal(node: HTMLElement) {
    document.body.appendChild(node);
    return {
      destroy() {
        node.remove();
      },
    };
  }
</script>

<!-- The trigger snippet's own button handles the keyboard; its clicks bubble up to here. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<span
  bind:this={triggerElement}
  class="inline-flex {extraClass}"
  onclick={toggle}
  data-testid="{testId}-trigger"
>
  {@render trigger({ open })}
</span>

{#if open}
  <div
    use:portal
    bind:this={contentElement}
    style="position:fixed;transform:translateY(-50%);{position}"
    class="z-[99] rounded-lg border border-border-subtle bg-white px-4 py-3 text-sm text-slate-700 shadow-lg {contentClass}"
    data-testid="{testId}-content"
  >
    {@render children()}
  </div>
{/if}
