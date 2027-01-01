import type { Snippet } from "svelte";

export type ColumnDef<Row> = {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  // Present, and the table has onSortChange → the column shows sort controls.
  compare?: (a: Row, b: Row) => number;
  // Extra classes for the column's cells, e.g. "w-24".
  class?: string;
  /** The column's minimum width, a CSS length such as "16rem". */
  minWidth?: string;
  render: Snippet<[Row]>;
};

/** `null` is the third state of a column's sort cycle: back to the rows' own order. */
export type SortDir = "asc" | "desc" | null;
