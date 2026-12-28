export type TheilSenFit = { intercept: number; slope: number };

/** Median; the mean of the two middle values for an even count. */
function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * The Theil–Sen exponential fit y = exp(intercept + slope × x): the slope is the median of the
 * pairwise slopes of ln y, the intercept the median of ln y − slope × x. Median-based, so one
 * outlier year barely moves it. Points with a null y or a y at zero or below are left out;
 * null below 2 points that remain.
 */
export function theilSenExponentialFit(
  points: { x: number; y: number | null }[],
): TheilSenFit | null {
  const logPoints = points
    .filter((p): p is { x: number; y: number } => p.y !== null && p.y > 0)
    .map((p) => ({ x: p.x, logY: Math.log(p.y) }));
  if (logPoints.length < 2) return null;
  const slopes = logPoints.flatMap((a, i) =>
    logPoints.slice(i + 1).map((b) => (b.logY - a.logY) / (b.x - a.x)),
  );
  const slope = median(slopes);
  const intercept = median(logPoints.map((p) => p.logY - slope * p.x));
  return { intercept, slope };
}
