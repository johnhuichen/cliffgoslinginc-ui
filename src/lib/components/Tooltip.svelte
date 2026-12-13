<script lang="ts">
  // A short text label for the element it wraps, such as an icon button or truncated text,
  // shown while that element is hovered or focused. It holds plain text and can't be clicked;
  // for longer help that opens on click, use HelpTooltip.
  import type { Snippet } from "svelte";

  import {
    floatingStyle,
    onLayoutChange,
    portal,
    type Placement,
  } from "./floating";

  let {
    text,
    placement = "above",
    class: extraClass = "",
    testId = "tooltip",
    children,
  }: {
    /** The label, a few words such as "Copy link". */
    text: string;
    placement?: Placement;
    /** Appended to the wrapper's classes, for layout such as `ml-1`. */
    class?: string;
    /** Test ID of the wrapper; the label's is `<testId>-label`. */
    testId?: string;
    /** The labelled element. */
    children: Snippet;
  } = $props();

  const uid = $props.id();
  const labelId = `${uid}-label`;
  let wrapper: HTMLElement | undefined = $state();
  let label: HTMLElement | undefined = $state();
  let hovered = $state(false);
  let focused: Element | undefined = $state();
  let position = $state("");

  const shown = $derived(hovered || focused !== undefined);
  // The element screen readers announce the label for: the focused one, else the wrapped one.
  const described = $derived(
    shown ? (focused ?? wrapper?.firstElementChild ?? undefined) : undefined,
  );

  function updatePosition() {
    if (!wrapper || !label) return;
    position = floatingStyle(
      wrapper.getBoundingClientRect(),
      label.getBoundingClientRect().height,
      placement,
    );
  }

  function hideOnEscape(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    hovered = false;
    focused = undefined;
  }

  $effect(() => {
    if (!shown) return;
    updatePosition();
    const stopFollowing = onLayoutChange(updatePosition);
    // Capture, so the label hides even if something stops the event's propagation. It isn't
    // stopped here, so a surrounding Modal still gets the Escape.
    window.addEventListener("keydown", hideOnEscape, true);
    return () => {
      stopFollowing();
      window.removeEventListener("keydown", hideOnEscape, true);
    };
  });

  $effect(() => {
    if (!described) return;
    const element = described;
    const own = element.getAttribute("aria-describedby");
    element.setAttribute(
      "aria-describedby",
      own ? `${own} ${labelId}` : labelId,
    );
    return () => {
      if (own) element.setAttribute("aria-describedby", own);
      else element.removeAttribute("aria-describedby");
    };
  });
</script>

<!-- Hovering only shows the label; the wrapped element keeps its own role and keyboard handling. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<span
  bind:this={wrapper}
  class="inline-flex {extraClass}"
  onpointerenter={() => (hovered = true)}
  onpointerleave={() => (hovered = false)}
  onfocusin={(event) => (focused = event.target as Element)}
  onfocusout={() => (focused = undefined)}
  data-testid={testId}
>
  {@render children()}
</span>

{#if shown}
  <div
    use:portal
    bind:this={label}
    id={labelId}
    role="tooltip"
    style={position}
    class="pointer-events-none z-[99] max-w-xs rounded bg-slate-800 px-2 py-1 text-xs text-white shadow"
    data-testid="{testId}-label"
  >
    {text}
  </div>
{/if}
