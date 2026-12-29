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
    /** Formats the min and max beside the track and the current value under the thumb. */
    formatValue?: (value: number) => string;
    disabled?: boolean;
    /** Appended to the slider's own classes, for layout such as `w-64`. */
    class?: string;
    testId?: string;
  } = $props();

  const shown = $derived(Math.min(Math.max(value, min), max));
  const fraction = $derived(max > min ? (shown - min) / (max - min) : 0);
  const filled = $derived(fraction * 100);

  // The value label's width, so it can stay inside the track at the ends.
  let labelWidth = $state(0);
</script>

<div class="flex gap-2 text-xs {extraClass}" data-testid={testId}>
  <span class="leading-5 text-muted" data-testid="{testId}-min">
    {formatValue(min)}
  </span>
  <div class="track relative min-w-0 flex-1" data-testid="{testId}-track">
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
    <div class="relative h-4">
      <span
        bind:clientWidth={labelWidth}
        style:--fraction={fraction}
        style:--half="{labelWidth / 2}px"
        class="value absolute top-0 whitespace-nowrap text-muted"
        data-testid="{testId}-value"
      >
        {formatValue(shown)}
      </span>
    </div>
  </div>
  <span class="leading-5 text-muted" data-testid="{testId}-max">
    {formatValue(max)}
  </span>
</div>

<style>
  .track {
    --thumb-size: 1rem;
  }

  .slider {
    appearance: none;
    width: 100%;
    height: 1.25rem;
    margin: 0;
    background: transparent;
    cursor: pointer;
    border-radius: 0.25rem;
  }

  /* Centred on the thumb's real centre, which is half a thumb in from the track's ends at the
     extremes. The clamp keeps the whole label inside the track. */
  .value {
    left: clamp(
      var(--half),
      calc(
        var(--thumb-size) / 2 + (100% - var(--thumb-size)) * var(--fraction)
      ),
      calc(100% - var(--half))
    );
    transform: translateX(-50%);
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
    width: var(--thumb-size);
    height: var(--thumb-size);
    margin-top: -0.3125rem;
    border: 1px solid var(--color-primary-border);
    border-radius: 9999px;
    background: var(--color-primary);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.15);
  }

  .slider::-moz-range-thumb {
    box-sizing: border-box;
    width: var(--thumb-size);
    height: var(--thumb-size);
    border: 1px solid var(--color-primary-border);
    border-radius: 9999px;
    background: var(--color-primary);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.15);
  }
</style>
