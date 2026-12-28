import { describe, expect, it } from "vitest";

import { theilSenExponentialFit } from "./theilSen";

const pointsOf = (pairs: [number, number | null][]) =>
  pairs.map(([x, y]) => ({ x, y }));

/** The fitted value at x. */
const fittedAt = (
  fit: { intercept: number; slope: number } | null,
  x: number,
) => Math.exp(fit!.intercept + fit!.slope * x);

describe("theilSenExponentialFit", () => {
  // y = 2 × 1.5^(x − 2020), through every point.
  const growing = pointsOf([
    [2020, 2],
    [2021, 3],
    [2022, 4.5],
    [2023, 6.75],
  ]);

  it("draws exp(intercept + slope × x) through ln y", () => {
    const fit = theilSenExponentialFit(growing);
    expect(fittedAt(fit, 2020)).toBeCloseTo(2, 9);
    expect(fittedAt(fit, 2021)).toBeCloseTo(3, 9);
    expect(fittedAt(fit, 2022)).toBeCloseTo(4.5, 9);
    expect(fittedAt(fit, 2023)).toBeCloseTo(6.75, 9);
  });

  it("has exp(slope) − 1 as the growth per year", () => {
    expect(Math.exp(theilSenExponentialFit(growing)!.slope) - 1).toBeCloseTo(
      0.5,
      9,
    );
  });

  it("leaves out a null y and fits the other points", () => {
    const fit = theilSenExponentialFit(
      pointsOf([
        [2020, 2],
        [2021, null],
        [2022, 4.5],
        [2023, 6.75],
      ]),
    );
    expect(Math.exp(fit!.slope) - 1).toBeCloseTo(0.5, 9);
  });

  it.each([
    ["zero", 0],
    ["negative", -5],
  ])("leaves out a point at %s", (_name, value) => {
    const withPoint = theilSenExponentialFit(
      pointsOf([
        [2020, 2],
        [2021, value],
        [2022, 4.5],
        [2023, 6.75],
      ]),
    );
    const without = theilSenExponentialFit(
      pointsOf([
        [2020, 2],
        [2022, 4.5],
        [2023, 6.75],
      ]),
    );
    expect(withPoint).toEqual(without);
    expect(withPoint).not.toBeNull();
  });

  it.each([
    ["no points", []],
    ["one point", [[2024, 100]]],
    [
      "one positive point",
      [
        [2022, 0],
        [2023, 100],
        [2024, -3],
        [2025, null],
      ],
    ],
    [
      "no positive point",
      [
        [2023, 0],
        [2024, -1],
      ],
    ],
  ] as [string, [number, number | null][]][])(
    "is null with %s",
    (_name, pairs) => {
      expect(theilSenExponentialFit(pointsOf(pairs))).toBeNull();
    },
  );

  describe("estimator", () => {
    // ln y rises by 0.5 per year: y = exp(0.5 × (x − 2020)).
    const onTheLine = (x: number) => Math.exp(0.5 * (x - 2020));

    it("is barely moved by an outlier year", () => {
      const years = [2020, 2021, 2022, 2023, 2024, 2025];
      const series = (outlier: number) =>
        pointsOf(
          years.map((x) => [x, x === 2023 ? outlier : onTheLine(x)] as const),
        );
      const clean = theilSenExponentialFit(series(onTheLine(2023)))!;
      const outlying = theilSenExponentialFit(series(1_000_000))!;
      expect(clean.slope).toBeCloseTo(0.5, 9);
      expect(outlying.slope).toBeCloseTo(clean.slope, 9);
      expect(outlying.intercept).toBeCloseTo(clean.intercept, 9);
    });

    it("takes the mean of the two middle slopes for an even count", () => {
      // ln y is 0, 1, 4, 5. Six slopes sorted: 1, 1, 5/3, 2, 2, 3; the median is (5/3 + 2) / 2 = 11/6.
      const fit = theilSenExponentialFit(
        pointsOf([
          [2020, Math.exp(0)],
          [2021, Math.exp(1)],
          [2022, Math.exp(4)],
          [2023, Math.exp(5)],
        ]),
      );
      expect(fit!.slope).toBeCloseTo(11 / 6, 9);
    });

    it("takes the median of ln y − slope × x as the intercept", () => {
      // ln y is 0, 1, 5 at x 0, 1, 2. Slopes 1, 5/2, 4 give 5/2; ln y − 5/2 × x is 0, −3/2, 0, so the median is 0 and the mean is −1/2.
      const fit = theilSenExponentialFit(
        pointsOf([
          [0, Math.exp(0)],
          [1, Math.exp(1)],
          [2, Math.exp(5)],
        ]),
      );
      expect(fit!.slope).toBeCloseTo(2.5, 9);
      expect(fit!.intercept).toBeCloseTo(0, 9);
    });
  });
});
