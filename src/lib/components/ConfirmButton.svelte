<script lang="ts">
  // A two-click button: the first click arms it, the second runs the action, and a click
  // anywhere else, blur or Escape disarms it.
  import Button from "./Button.svelte";
  import type { ButtonSize, ButtonVariant } from "./Button.types";

  let {
    label,
    variant = "danger",
    size = "sm",
    ariaLabel,
    onconfirm,
    class: extraClass = "",
    testId = "confirm-button",
  }: {
    /** Such as "Delete"; the armed button reads "Delete?". */
    label: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Such as "Delete card"; armed, the button is labelled "Confirm: Delete card". */
    ariaLabel?: string;
    onconfirm: () => void;
    /** Appended to the button's own classes, for layout such as `ml-2`. */
    class?: string;
    testId?: string;
  } = $props();

  let armed = $state(false);
  let button: HTMLElement | undefined = $state();

  const armedLabel = $derived(`${label}?`);

  function handleClick() {
    if (armed) {
      armed = false;
      onconfirm();
    } else {
      armed = true;
    }
  }

  // Blur alone misses browsers that don't focus a clicked button, such as Safari.
  function handleWindowClick(event: MouseEvent) {
    if (armed && !button?.contains(event.target as Node)) armed = false;
  }

  function handleWindowKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") armed = false;
  }
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleWindowKeydown} />

<Button
  bind:ref={button}
  {variant}
  {size}
  type="button"
  aria-label={armed ? `Confirm: ${ariaLabel ?? label}` : ariaLabel}
  onclick={handleClick}
  onblur={() => (armed = false)}
  class={extraClass}
  {testId}
  data-armed={armed}
>
  <!-- All three labels share one grid cell. The invisible armed label reserves the armed width,
       so the button keeps its width when it arms. Both visible labels stay in the DOM and only
       toggle `hidden`: swapping them would detach the label a click landed on before the
       window's click handler runs, so that handler would see a target outside the button and
       disarm it in the same click. -->
  <span class="grid">
    <span
      class="invisible col-start-1 row-start-1 whitespace-nowrap"
      aria-hidden="true"
    >
      {armedLabel}
    </span>
    <span
      class="col-start-1 row-start-1 whitespace-nowrap"
      class:hidden={armed}
      data-testid="{testId}-label"
    >
      {label}
    </span>
    <span
      class="col-start-1 row-start-1 whitespace-nowrap"
      class:hidden={!armed}
      data-testid="{testId}-armed-label"
    >
      {armedLabel}
    </span>
  </span>
</Button>
