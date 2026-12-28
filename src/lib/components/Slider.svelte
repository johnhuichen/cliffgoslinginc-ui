<script lang="ts">
  let {
    value,
    min,
    max,
    step = 1,
    onchange,
    label,
    formatValue = String,
    disabled = false,
    class: extraClass = "",
    testId = "slider",
  }: {
    value: number;
    min: number;
    max: number;
    step?: number;
    /** Called as the thumb moves, not only on release. */
    onchange: (value: number) => void;
    /** The input's accessible name; the visible title is the app's. */
    label: string;
    /** Formats the min and max shown at the track's two ends. */
    formatValue?: (value: number) => string;
    disabled?: boolean;
    /** Appended to the slider's own classes, for layout such as `w-64`. */
    class?: string;
    testId?: string;
  } = $props();

  const shown = $derived(Math.min(Math.max(value, min), max));
  const filled = $derived(max > min ? ((shown - min) / (max - min)) * 100 : 0);
</script>

<div class="inline-flex flex-col gap-1 {extraClass}" data-testid={testId}>
  <input
    type="range"
    {min}
    {max}
    {step}
    {disabled}
    value={shown}
    aria-label={label}
    oninput={(event) => onchange(event.currentTarget.valueAsNumber)}
    style:--filled="{filled}%"
    class="slider"
    data-testid="{testId}-input"
  />
  <div class="flex justify-between text-xs text-muted">
    <span data-testid="{testId}-min">{formatValue(min)}</span>
    <span data-testid="{testId}-max">{formatValue(max)}</span>
  </div>
</div>

<style>
  .slider {
    appearance: none;
    width: 100%;
    height: 1.25rem;
    margin: 0;
    background: transparent;
    cursor: pointer;
    border-radius: 0.25rem;
  }

  .slider:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .slider:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  .slider::-webkit-slider-runnable-track {
    height: 0.375rem;
    border-radius: 9999px;
    background: linear-gradient(
      to right,
      var(--color-primary) var(--filled),
      var(--color-border) var(--filled)
    );
  }

  .slider::-moz-range-track {
    height: 0.375rem;
    border-radius: 9999px;
    background: linear-gradient(
      to right,
      var(--color-primary) var(--filled),
      var(--color-border) var(--filled)
    );
  }

  .slider::-webkit-slider-thumb {
    appearance: none;
    box-sizing: border-box;
    width: 1rem;
    height: 1rem;
    margin-top: -0.3125rem;
    border: 1px solid var(--color-primary-border);
    border-radius: 9999px;
    background: var(--color-primary);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.15);
  }

  .slider::-moz-range-thumb {
    box-sizing: border-box;
    width: 1rem;
    height: 1rem;
    border: 1px solid var(--color-primary-border);
    border-radius: 9999px;
    background: var(--color-primary);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.15);
  }
</style>
