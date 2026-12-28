import { render } from "@testing-library/svelte";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Stub the crosshair and spy on the lines and axes so tests can read the tooltip template and
// what is drawn.
vi.mock("@unovis/svelte", async (importOriginal) => {
  const original = await importOriginal<typeof import("@unovis/svelte")>();
  const spy = (component: unknown) =>
    vi.fn(component as (...args: unknown[]) => unknown);
  return {
    ...original,
    VisLine: spy(original.VisLine),
    VisAxis: spy(original.VisAxis),
    VisXYContainer: spy(original.VisXYContainer),
    VisCrosshair: vi.fn(),
  };
});

import { VisAxis, VisCrosshair, VisLine, VisXYContainer } from "@unovis/svelte";

import MultiSeriesChart from "./MultiSeriesChart.svelte";
import type { ChartSeries } from "./MultiSeriesChart.types";

const reported: ChartSeries = {
  name: "Reported net income",
  // 10 × 1.2^(x − 2020)
  points: [
    { x: 2020, y: 10 },
    { x: 2021, y: 12 },
    { x: 2022, y: 14.4 },
    { x: 2023, y: 17.28 },
  ],
};

const normalized: ChartSeries = {
  name: "Normalized net income",
  // 20 × 0.9^(x − 2020)
  points: [
    { x: 2020, y: 20 },
    { x: 2021, y: 18 },
    { x: 2022, y: 16.2 },
    { x: 2023, y: 14.58 },
  ],
};

const midCycle: ChartSeries = {
  name: "Mid-cycle net income",
  points: [
    { x: 2020, y: 5 },
    { x: 2021, y: 5 },
    { x: 2022, y: 5 },
    { x: 2023, y: 5 },
  ],
};

type Row = { x: number; values: (number | null)[]; fitted: (number | null)[] };
type LineProps = {
  data?: unknown;
  x: (row: Row) => number;
  y: (row: Row) => number | undefined;
  color: string;
  lineDashArray?: number[];
};

// The container's one data array, which unovis hands to every line.
const containerRows = () =>
  propsOf<{ data: Row[] }>(VisXYContainer).at(-1)!.data;

// What a line draws: its y at each of the container's rows, with undefined where it has a gap.
const drawnBy = (line: LineProps) =>
  containerRows().map((row) => [line.x(row), line.y(row)]);
const drawnYs = (line: LineProps) => containerRows().map((row) => line.y(row));

// Svelte 5 calls a component as (anchor, props).
function propsOf<T>(component: unknown): T[] {
  return vi
    .mocked(component as (...args: unknown[]) => unknown)
    .mock.calls.map((call) => call[1] as T);
}

function renderChart(props: Record<string, unknown> = {}) {
  return render(MultiSeriesChart, {
    series: [reported, normalized, midCycle],
    ...props,
  });
}

function footnoteLines(view: ReturnType<typeof renderChart>, testId?: string) {
  return view
    .queryAllByTestId(`${testId ?? "multi-series-chart"}-footnote-line`)
    .map((line) => line.textContent?.replace(/\s+/g, " ").trim());
}

function tooltipText(props: Record<string, unknown>, row: Row): string {
  renderChart(props);
  const { template } = propsOf<{ template: (row: Row) => string }>(
    VisCrosshair,
  ).at(-1)!;
  const tooltip = document.createElement("div");
  tooltip.innerHTML = template(row);
  return tooltip.textContent ?? "";
}

beforeEach(() => {
  vi.mocked(VisLine).mockClear();
  vi.mocked(VisXYContainer).mockClear();
  vi.mocked(VisAxis).mockClear();
  vi.mocked(VisCrosshair).mockClear();
});

describe("MultiSeriesChart footnote", () => {
  it("has one line per series with a fit, in series order, with the growth per year", () => {
    const view = renderChart();
    expect(footnoteLines(view)).toEqual([
      "Reported net income, fitted trend: 20.0% per year",
      "Normalized net income, fitted trend: -10.0% per year",
      "Mid-cycle net income, fitted trend: 0.0% per year",
    ]);
  });

  it("formats the growth to one decimal and signs only a negative", () => {
    const view = renderChart({
      series: [
        {
          name: "Up",
          points: [
            { x: 2020, y: 100 },
            { x: 2021, y: 118.2 },
          ],
        },
        {
          name: "Down",
          points: [
            { x: 2020, y: 100 },
            { x: 2021, y: 96.5 },
          ],
        },
      ],
    });
    expect(footnoteLines(view)).toEqual([
      "Up, fitted trend: 18.2% per year",
      "Down, fitted trend: -3.5% per year",
    ]);
  });

  it("leaves out a series with fewer than 2 points above zero, though it is drawn", () => {
    const flat: ChartSeries = {
      name: "Loss making",
      points: [
        { x: 2020, y: -3 },
        { x: 2021, y: 0 },
        { x: 2022, y: 4 },
        { x: 2023, y: null },
      ],
    };
    const view = renderChart({ series: [reported, flat, normalized] });
    expect(footnoteLines(view)).toEqual([
      "Reported net income, fitted trend: 20.0% per year",
      "Normalized net income, fitted trend: -10.0% per year",
    ]);
    const solid = propsOf<LineProps>(VisLine).filter((p) => !p.lineDashArray);
    expect(solid.map((p) => drawnYs(p))).toContainEqual([-3, 0, 4, undefined]);
  });

  it("is absent when no series has a fit", () => {
    const view = renderChart({
      series: [
        {
          name: "Short",
          points: [
            { x: 2020, y: 1 },
            { x: 2021, y: 0 },
          ],
        },
      ],
    });
    expect(view.queryByTestId("multi-series-chart-footnote")).toBeNull();
    expect(footnoteLines(view)).toEqual([]);
  });

  it("uses the testId for the footnote", () => {
    const view = renderChart({ testId: "income-chart" });
    expect(view.getByTestId("income-chart-footnote")).toBeTruthy();
    expect(footnoteLines(view, "income-chart")).toHaveLength(3);
  });

  it("shows each line's sample in the series' colour", () => {
    const view = renderChart();
    const colours = view
      .getAllByTestId("multi-series-chart-footnote-line")
      .map((line) => (line.firstElementChild as HTMLElement).style.borderColor);
    expect(colours).toEqual([
      "var(--color-chart-1)",
      "var(--color-chart-2)",
      "var(--color-chart-3)",
    ]);
  });
});

describe("MultiSeriesChart lines", () => {
  it("draws each series solid and its fit dashed [5, 4], in the series' colour at 80% opacity", () => {
    renderChart({ series: [reported, normalized] });
    const lines = propsOf<LineProps>(VisLine);
    expect(
      lines.map((l) => [
        l.color,
        l.lineDashArray,
        drawnYs(l).filter((y) => y !== undefined).length,
      ]),
    ).toEqual([
      ["var(--color-chart-1)", undefined, 4],
      ["color-mix(in srgb, var(--color-chart-1) 80%, transparent)", [5, 4], 4],
      ["var(--color-chart-2)", undefined, 4],
      ["color-mix(in srgb, var(--color-chart-2) 80%, transparent)", [5, 4], 4],
    ]);
  });

  it("draws the fit through the series' growth", () => {
    renderChart({ series: [reported] });
    const fit = propsOf<LineProps>(VisLine).find((l) => l.lineDashArray)!;
    expect(drawnYs(fit)).toEqual(
      [10, 12, 14.4, 17.28].map((y) => expect.closeTo(y, 6)),
    );
  });

  it("draws no null y", () => {
    renderChart({
      series: [
        {
          name: "Gap",
          points: [
            { x: 2020, y: 1 },
            { x: 2021, y: null },
            { x: 2022, y: 3 },
          ],
        },
      ],
    });
    const solid = propsOf<LineProps>(VisLine).find((l) => !l.lineDashArray)!;
    expect(drawnBy(solid)).toEqual([
      [2020, 1],
      [2022, 3],
    ]);
  });

  it("starts the palette over after six series", () => {
    const many = Array.from({ length: 7 }, (_, i) => ({
      name: `S${i}`,
      points: [
        { x: 2020, y: 1 + i },
        { x: 2021, y: 2 + i },
      ],
    }));
    renderChart({ series: many });
    const solid = propsOf<LineProps>(VisLine).filter((l) => !l.lineDashArray);
    expect(solid.map((l) => l.color)).toEqual([
      "var(--color-chart-1)",
      "var(--color-chart-2)",
      "var(--color-chart-3)",
      "var(--color-chart-4)",
      "var(--color-chart-5)",
      "var(--color-chart-6)",
      "var(--color-chart-1)",
    ]);
  });
});

describe("MultiSeriesChart data", () => {
  // B has no value in 2020 and A has none in 2022.
  const a: ChartSeries = {
    name: "A",
    points: [
      { x: 2021, y: 1 },
      { x: 2020, y: 2 },
      { x: 2022, y: null },
    ],
  };
  const b: ChartSeries = {
    name: "B",
    points: [
      { x: 2021, y: 10 },
      { x: 2022, y: 20 },
      { x: 2023, y: 40 },
    ],
  };

  it("gives the container one row per x of any series, in order, with each series' value and fit", () => {
    renderChart({ series: [a, b] });
    const rows = containerRows();
    expect(rows.map((r) => r.x)).toEqual([2020, 2021, 2022, 2023]);
    expect(rows.map((r) => r.values)).toEqual([
      [2, null],
      [1, 10],
      [null, 20],
      [null, 40],
    ]);
    // The fit is defined only at the x of the series' own drawn points.
    expect(rows.map((r) => r.fitted.map((f) => f !== null))).toEqual([
      [true, false],
      [true, true],
      [false, true],
      [false, true],
    ]);
    expect(rows[1].fitted[1]).toBeCloseTo(10, 6);
    expect(rows[3].fitted[1]).toBeCloseTo(40, 6);
  });

  it("gives no line a data prop of its own, so each reads the container's rows", () => {
    renderChart({ series: [a, b] });
    const lines = propsOf<LineProps>(VisLine);
    expect(lines).toHaveLength(4);
    for (const line of lines) expect(line.data).toBeUndefined();
  });

  it("makes series i's line return its value per row, undefined at a gap, and its fit return the fitted value", () => {
    renderChart({ series: [a, b] });
    const [aLine, aFit, bLine, bFit] = propsOf<LineProps>(VisLine);
    expect(drawnYs(aLine)).toEqual([2, 1, undefined, undefined]);
    expect(drawnYs(bLine)).toEqual([undefined, 10, 20, 40]);
    expect(drawnYs(aFit).map((y) => y !== undefined)).toEqual([
      true,
      true,
      false,
      false,
    ]);
    expect(drawnYs(bFit).map((y) => y !== undefined)).toEqual([
      false,
      true,
      true,
      true,
    ]);
    expect(drawnYs(bFit)[1]).toBeCloseTo(10, 6);
    expect(containerRows().map((row) => aLine.x(row))).toEqual([
      2020, 2021, 2022, 2023,
    ]);
  });
});

describe("MultiSeriesChart axes", () => {
  it("labels x, shows whole-number ticks and formats the y ticks with formatTick", () => {
    renderChart({ formatTick: (v: number) => `$${v}`, xLabel: "Fiscal year" });
    const [x, y] = propsOf<{
      label?: string;
      numTicks?: number;
      tickFormat: (v: number) => string;
    }>(VisAxis).slice(0, 2);
    expect(x.label).toBe("Fiscal year");
    expect(x.numTicks).toBe(8);
    expect(x.tickFormat(2021)).toBe("2021");
    expect(x.tickFormat(2021.5)).toBe("");
    expect(y.tickFormat(5)).toBe("$5");
  });

  it("labels x 'Year' and formats y ticks like values by default", () => {
    renderChart({ formatValue: (v: number) => `${v} USD` });
    const [x, y] = propsOf<{
      label?: string;
      tickFormat: (v: number) => string;
    }>(VisAxis).slice(0, 2);
    expect(x.label).toBe("Year");
    expect(y.tickFormat(5)).toBe("5 USD");
  });
});

describe("MultiSeriesChart tooltip", () => {
  const row: Row = { x: 2021, values: [12, 18, 5], fitted: [] };

  it("shows the year and each series' value", () => {
    const text = tooltipText({}, row);
    expect(text).toContain("2021");
    expect(text).toContain("Reported net income12.00");
    expect(text).toContain("Normalized net income18.00");
    expect(text).toContain("Mid-cycle net income5.00");
  });

  it("formats the values with formatValue", () => {
    const text = tooltipText({ formatValue: (v: number) => `$${v}M` }, row);
    expect(text).toContain("Reported net income$12M");
  });

  it("leaves out a series with no value that year", () => {
    const text = tooltipText(
      {},
      { x: 2021, values: [12, null, 5], fitted: [] },
    );
    expect(text).not.toContain("Normalized net income");
  });

  it("adds tooltipDetail(x) under the values when given", () => {
    const tooltipDetail = vi.fn((x: number) => `<i>Formula for ${x}</i>`);
    const text = tooltipText({ tooltipDetail }, row);
    expect(tooltipDetail).toHaveBeenCalledWith(2021);
    expect(text.endsWith("Formula for 2021")).toBe(true);
  });

  it("escapes a series name", () => {
    const text = tooltipText(
      {
        series: [
          {
            name: "<b>Bold</b>",
            points: [
              { x: 2020, y: 1 },
              { x: 2021, y: 2 },
            ],
          },
        ],
      },
      { x: 2021, values: [2], fitted: [] },
    );
    expect(text).toContain("<b>Bold</b>");
  });
});

describe("MultiSeriesChart with too few points", () => {
  it.each([
    ["no series", []],
    ["a series without points", [{ name: "Empty", points: [] }]],
    [
      "one drawn point",
      [
        {
          name: "One",
          points: [
            { x: 2020, y: 1 },
            { x: 2021, y: null },
          ],
        },
      ],
    ],
  ])("renders nothing with %s", (_name, series) => {
    const view = renderChart({ series });
    expect(view.container.querySelector("[data-testid]")).toBeNull();
    expect(view.container.textContent).toBe("");
  });

  it("renders with two drawn points across series", () => {
    const view = renderChart({
      series: [
        { name: "A", points: [{ x: 2020, y: 1 }] },
        { name: "B", points: [{ x: 2021, y: 2 }] },
      ],
    });
    expect(view.getByTestId("multi-series-chart")).toBeTruthy();
    expect(view.queryByTestId("multi-series-chart-footnote")).toBeNull();
  });
});
