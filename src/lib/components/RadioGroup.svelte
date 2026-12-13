<script lang="ts">
  // A set of options with one selected. As in a native radio group, Tab reaches only the
  // selected option and the arrow keys move the selection, wrapping at either end.
  import type { SelectOption } from "./Select.types";

  let {
    legend,
    options,
    value = $bindable(),
    class: extraClass = "",
    testId = "radio-group",
  }: {
    /** Names the group. */
    legend: string;
    options: SelectOption[];
    /** The selected option's value; none is selected while it matches no option. */
    value?: string;
    /** Appended to the fieldset's own classes, for layout such as `mt-4`. */
    class?: string;
    /** Prefix of the parts' test IDs: `<testId>-legend` and `<testId>-option`. */
    testId?: string;
  } = $props();

  const STEPS: Record<string, number> = {
    ArrowDown: 1,
    ArrowRight: 1,
    ArrowUp: -1,
    ArrowLeft: -1,
  };

  const uid = $props.id();
  const legendId = `${uid}-legend`;
  let buttons: HTMLButtonElement[] = $state([]);

  // A disabled option can still be the checked one, as in a native radio group, but Tab then
  // reaches the first enabled option instead.
  const selectedIndex = $derived(
    options.findIndex((option) => option.value === value),
  );
  const tabbableIndex = $derived(
    selectedIndex >= 0 && !options[selectedIndex].disabled
      ? selectedIndex
      : options.findIndex((option) => !option.disabled),
  );

  function select(index: number) {
    value = options[index].value;
    buttons[index].focus();
  }

  function handleKeydown(event: KeyboardEvent, index: number) {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    let next = index;
    do {
      next = (next + step + options.length) % options.length;
    } while (options[next].disabled && next !== index);
    select(next);
  }
</script>

<fieldset
  role="radiogroup"
  aria-labelledby={legendId}
  class="flex flex-col gap-2 {extraClass}"
  data-testid={testId}
>
  <legend
    id={legendId}
    class="mb-1 text-sm font-medium text-slate-700"
    data-testid="{testId}-legend"
  >
    {legend}
  </legend>
  {#each options as option, index (option.value)}
    {@const checked = index === selectedIndex}
    <button
      bind:this={buttons[index]}
      type="button"
      role="radio"
      aria-checked={checked}
      disabled={option.disabled}
      tabindex={index === tabbableIndex ? 0 : -1}
      onclick={() => select(index)}
      onkeydown={(event) => handleKeydown(event, index)}
      class="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded text-sm text-slate-700 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-slate-700"
      data-testid="{testId}-option"
    >
      <i
        class={checked
          ? "fa-solid fa-circle-dot text-primary"
          : "fa-regular fa-circle"}
        aria-hidden="true"
      ></i>
      {option.label}
    </button>
  {/each}
</fieldset>
