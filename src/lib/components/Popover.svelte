<script lang="ts">
  // A trigger that toggles content shown next to it. The content is rendered on `document.body`,
  // so a parent's `overflow` or stacking can't clip it.
  import type { Snippet } from "svelte";

  import {
    floatingStyle,
    onLayoutChange,
    portal,
    type Placement,
  } from "./floating";

  let {
    trigger,
    open = $bindable(false),
    placement = "beside",
    padded = true,
    class: extraClass = "",
    contentClass = "",
    testId = "popover",
    children,
  }: {
    /** The element that toggles the popover, usually a button. Gets whether it is open. */
    trigger: Snippet<[{ open: boolean }]>;
    /** Whether the content is shown; bind it to close the popover from the content. */
    open?: boolean;
    placement?: Placement;
    /** `false` drops the content's padding, for content that fills it edge to edge. */
    padded?: boolean;
    /** Appended to the trigger wrapper's classes, for layout such as `ml-1`. */
    class?: string;
    /** Appended to the content's classes, such as a width. */
    contentClass?: string;
    /** Prefix of the parts' test IDs: `<testId>-trigger` and `-content`. */
    testId?: string;
    children: Snippet;
  } = $props();

  let triggerElement: HTMLElement | undefined = $state();
  let contentElement: HTMLElement | undefined = $state();
  let position = $state("");

  function updatePosition() {
    if (!triggerElement || !contentElement) return;
    position = floatingStyle(
      triggerElement.getBoundingClientRect(),
      contentElement.getBoundingClientRect().height,
      placement,
    );
  }

  function toggle() {
    open = !open;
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
    // After the content renders, so its height is known.
    updatePosition();
    const stopFollowing = onLayoutChange(updatePosition);
    // Capture, so content closes even if something stops the event's propagation.
    window.addEventListener("pointerdown", handleWindowPointerdown, true);
    window.addEventListener("keydown", handleWindowKeydown, true);
    return () => {
      stopFollowing();
      window.removeEventListener("pointerdown", handleWindowPointerdown, true);
      window.removeEventListener("keydown", handleWindowKeydown, true);
    };
  });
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
    style={position}
    class="z-[99] rounded-lg border border-border-subtle bg-white text-sm text-slate-700 shadow-lg {padded
      ? 'px-4 py-3'
      : ''} {contentClass}"
    data-testid="{testId}-content"
  >
    {@render children()}
  </div>
{/if}
