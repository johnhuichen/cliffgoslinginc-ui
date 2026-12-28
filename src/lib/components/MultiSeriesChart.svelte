<script lang="ts">
  import {
    VisAxis,
    VisCrosshair,
    VisLine,
    VisTooltip,
    VisXYContainer,
  } from "@unovis/svelte";

  import { theilSenExponentialFit } from "../theilSen";
  import type { ChartSeries } from "./MultiSeriesChart.types";

  const PALETTE_SIZE = 6;
  const FIT_DASH = [5, 4];
  const FIT_OPACITY_PERCENT = 80;

  type Drawn = { x: number; y: number };
  /** One entry per x, shared by every line: the container hands its one data array to each. */
  type Row = {
    x: number;
    values: (number | null)[];
    fitted: (number | null)[];
  };

  let {
    series,
    xLabel = "Year",
    formatValue = (value: number) => value.toFixed(2),
    formatTick = formatValue,
    tooltipDetail,
    height = 256,
    testId = "multi-series-chart",
  }: {
    series: ChartSeries[];
    xLabel?: string;
    /** Formats the values in the tooltip. */
    formatValue?: (value: number) => string;
    /** Formats the y axis ticks; defaults to `formatValue`. */
    formatTick?: (value: number) => string;
    /** Extra content under a year's values in the tooltip, for example a formula or the year's
     *  components; returns HTML. */
    tooltipDetail?: (x: number) => string;
    /** In px. */
    height?: number;
    testId?: string;
  } = $props();

  const colorOf = (index: number) =>
    `var(--color-chart-${(index % PALETTE_SIZE) + 1})`;

  const fitColorOf = (color: string) =>
    `color-mix(in srgb, ${color} ${FIT_OPACITY_PERCENT}%, transparent)`;

  const escapeHtml = (text: string) =>
    text
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

  const lines = $derived(
    series.map((entry, index) => {
      const drawn = entry.points
        .filter((p): p is Drawn => p.y !== null)
        .sort((a, b) => a.x - b.x);
      const fit = theilSenExponentialFit(drawn);
      return {
        name: entry.name,
        color: colorOf(index),
        drawn,
        fit,
        fitted: fit
          ? drawn.map((p) => ({
              x: p.x,
              y: Math.exp(fit.intercept + fit.slope * p.x),
            }))
          : [],
      };
    }),
  );

  const rows = $derived<Row[]>(
    [...new Set(lines.flatMap((line) => line.drawn.map((p) => p.x)))]
      .sort((a, b) => a - b)
      .map((x) => ({
        x,
        values: lines.map(
          (line) => line.drawn.find((p) => p.x === x)?.y ?? null,
        ),
        fitted: lines.map(
          (line) => line.fitted.find((p) => p.x === x)?.y ?? null,
        ),
      })),
  );

  const drawnCount = $derived(
    lines.reduce((count, line) => count + line.drawn.length, 0),
  );

  const yDomain = $derived.by<[number, number]>(() => {
    const ys = lines.flatMap((line) => [
      ...line.drawn.map((p) => p.y),
      ...line.fitted.map((p) => p.y),
    ]);
    const low = Math.min(...ys);
    const high = Math.max(...ys);
    const pad = (high - low) * 0.1 || Math.abs(high) * 0.1 || 1;
    return [low - pad, high + pad];
  });

  const footnote = $derived(
    lines.flatMap((line) => {
      if (!line.fit) return [];
      const growth = Number(((Math.exp(line.fit.slope) - 1) * 100).toFixed(1));
      return [
        { name: line.name, color: line.color, text: `${growth.toFixed(1)}%` },
      ];
    }),
  );

  const tooltip = (row: Row) => {
    const values = lines
      .flatMap((line, index) => {
        const value = row.values[index];
        return value === null
          ? []
          : [
              `<div class="flex justify-between gap-4"><span>${escapeHtml(line.name)}</span><span class="font-mono">${formatValue(value)}</span></div>`,
            ];
      })
      .join("");
    const detail = tooltipDetail?.(row.x);
    return `<div class="text-xs"><div class="mb-1 font-semibold">${row.x}</div>${values}${detail ? `<div class="mt-1 border-t border-slate-600 pt-1">${detail}</div>` : ""}</div>`;
  };
</script>

{#if drawnCount >= 2}
  <div data-testid={testId}>
    <VisXYContainer data={rows} {height} {yDomain}>
      {#each lines as line, index (index)}
        <VisLine
          x={(row: Row) => row.x}
          y={(row: Row) => row.values[index] ?? undefined}
          color={line.color}
          curveType="linear"
        />
        {#if line.fit}
          <VisLine
            x={(row: Row) => row.x}
            y={(row: Row) => row.fitted[index] ?? undefined}
            color={fitColorOf(line.color)}
            lineDashArray={FIT_DASH}
            curveType="linear"
          />
        {/if}
      {/each}
      <VisAxis
        type="x"
        label={xLabel}
        numTicks={8}
        tickFormat={(v: number) => (Number.isInteger(v) ? String(v) : "")}
      />
      <VisAxis type="y" tickFormat={formatTick} />
      <VisCrosshair
        x={(row: Row) => row.x}
        y={lines.map((_, index) => (row: Row) => row.values[index])}
        color={(_row: Row, index: number) => lines[index]?.color}
        template={tooltip}
      />
      <VisTooltip />
    </VisXYContainer>
    {#if footnote.length > 0}
      <div
        class="mt-2 flex flex-col gap-1 text-xs text-muted"
        data-testid="{testId}-footnote"
      >
        {#each footnote as entry, index (index)}
          <span
            class="flex items-center gap-1.5"
            data-testid="{testId}-footnote-line"
          >
            <span
              class="inline-block h-0 w-6 border-t-2 border-dashed"
              style:border-color={entry.color}
              style:opacity={FIT_OPACITY_PERCENT / 100}
            ></span>
            {entry.name}, fitted trend: {entry.text} per year
          </span>
        {/each}
      </div>
    {/if}
  </div>
{/if}
