export type ChartSeries = {
  name: string;
  /** x is the year; a null y is not drawn. */
  points: { x: number; y: number | null }[];
};
