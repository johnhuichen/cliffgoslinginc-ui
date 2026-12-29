// Content that floats next to an anchor element, shared by Popover and Tooltip. The content is
// rendered on `document.body`, so a parent's `overflow` or stacking can't clip it.

/**
 * Where floating content goes. `beside` is left or right of the anchor, on the side with more
 * room, and aligned with the anchor's top in the upper half of the window (the content hangs down
 * from it) or with its bottom in the lower half (the content stands up from it). `above` and
 * `below` line up with the anchor's left edge in the left half of the window and its right edge in
 * the right half. They go on the asked side when the content fits between the anchor and the
 * window's edge there, else on the side with more room, so a label above a button at the top of
 * the page goes below it instead.
 */
export type Placement = "beside" | "above" | "below";

const gap = 5;

/**
 * Inline CSS that places a fixed-position element `contentHeight` pixels tall next to an anchor
 * with this bounding rect, as `Placement` describes. Content taller than the room on its side,
 * from the anchor down to the window's bottom or up to its top (less the gap), gets that room as
 * `max-height` and `overflow-y:auto`, so it scrolls instead of leaving the window. The room itself
 * counts as too tall: the content's height is measured again after `max-height` shrinks it, and
 * that second call must give the same style.
 */
export function floatingStyle(
  anchor: DOMRect,
  contentHeight: number,
  placement: Placement,
): string {
  const inLeftHalf = anchor.left + anchor.width / 2 < window.innerWidth / 2;
  const limit = (room: number) =>
    contentHeight >= room ? `;max-height:${room}px;overflow-y:auto` : "";
  if (placement === "beside") {
    const inUpperHalf = anchor.top + anchor.height / 2 < window.innerHeight / 2;
    const side = inLeftHalf
      ? `left:${anchor.right + gap}px`
      : `right:${window.innerWidth - anchor.left + gap}px`;
    const vertical = inUpperHalf
      ? `top:${anchor.top}px`
      : `bottom:${window.innerHeight - anchor.bottom}px`;
    const room = inUpperHalf
      ? window.innerHeight - anchor.top - gap
      : anchor.bottom - gap;
    return `position:fixed;${vertical};${side}${limit(room)}`;
  }
  const edge = inLeftHalf
    ? `left:${anchor.left}px`
    : `right:${window.innerWidth - anchor.right}px`;
  const room = {
    above: anchor.top - gap,
    below: window.innerHeight - anchor.bottom - gap,
  };
  const other = placement === "above" ? "below" : "above";
  const side =
    contentHeight <= room[placement] || room[placement] >= room[other]
      ? placement
      : other;
  const vertical =
    side === "below"
      ? `top:${anchor.bottom + gap}px`
      : `bottom:${window.innerHeight - anchor.top + gap}px`;
  return `position:fixed;${vertical};${edge}${limit(room[side])}`;
}

/** Calls `update` whenever the window resizes or anything scrolls. Returns the unsubscribe. */
export function onLayoutChange(update: () => void): () => void {
  window.addEventListener("resize", update);
  // Capture, so scrolling any scrollable ancestor counts too.
  window.addEventListener("scroll", update, true);
  return () => {
    window.removeEventListener("resize", update);
    window.removeEventListener("scroll", update, true);
  };
}

/** A Svelte action that moves its element to `document.body`. */
export function portal(node: HTMLElement) {
  document.body.appendChild(node);
  return {
    destroy() {
      node.remove();
    },
  };
}
