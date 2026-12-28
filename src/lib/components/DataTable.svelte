<script lang="ts" generics="T">
  import type { Snippet } from "svelte";
  import { clsx } from "clsx";

  import type { ColumnDef, SortDir } from "./DataTable.types";
  import Button from "./Button.svelte";
  import IconButton from "./IconButton.svelte";

  let {
    columns,
    rows,
    width = "full",
    sortCol = undefined,
    sortDir = undefined,
    onSortChange = undefined,
    emptyMessage = undefined,
    footer = undefined,
    rowClass = undefined,
    fixedColumns = 1,
    numColumns = undefined,
    start = "first",
    groupOf = undefined,
    firstColumnMinWidth = undefined,
    columnMinWidth = undefined,
    class: extraClass = "",
    testId = "data-table",
  }: {
    columns: ColumnDef<T>[];
    rows: T[];
    width?: "full" | "fit";
    sortCol?: string;
    sortDir?: SortDir;
    /** Called with the column's next sort state; the caller sorts `rows`. */
    onSortChange?: (col: string, dir: SortDir) => void;
    emptyMessage?: string;
    footer?: Snippet;
    /** Extra classes for a row's `<tr>`, such as a highlight across the whole row. */
    rowClass?: (row: T) => string | undefined;
    /** How many leading columns are always shown and never paged; default 1. Paging, blank
     *  padding and the page ranges count only the columns after them. */
    fixedColumns?: number;
    /** Always show exactly this many columns after the fixed ones. With more, page through them in
     *  windows of this many, with Previous / Next controls above the table; with fewer, add blank
     *  columns on the right. The fixed columns are always shown. */
    numColumns?: number;
    /** Which end of the columns a paged table opens on, and which end its pages are counted from. */
    start?: "first" | "last";
    /** When set, a full-width heading row with this text comes before each run of rows whose group
     *  differs from the row before. Rows keep the order the caller gives. */
    groupOf?: (row: T) => string;
    /** Minimum width of the first column (the row labels), a CSS length such as "14rem". */
    firstColumnMinWidth?: string;
    /** Minimum width of every paged column (those after the `fixedColumns`), a CSS length such as
     *  "6.5rem". The other fixed columns take their width from their `class`. */
    columnMinWidth?: string;
    /** Appended to the outermost wrapper's classes, for layout such as `mt-4`. */
    class?: string;
    /** The table's test ID and the prefix of its parts': `<testId>-row`, `-header-<key>`, `-cell-<key>`, `-sort-<key>`, `-group`, `-previous`, `-next` and `-empty`. Blank padding columns use the keys `__blank-0`, `__blank-1`, … in the header and cell IDs. */
    testId?: string;
  } = $props();

  const alignClass = {
    left: "text-left",
    right: "text-right",
    center: "text-center",
  };

  const ariaSort = {
    asc: "ascending",
    desc: "descending",
  } as const;

  const fixedCount = $derived(Math.max(0, fixedColumns));
  const pagedColumns = $derived(columns.slice(fixedCount));

  /** `[from, to)` ranges into `pagedColumns`, in column order. Every page is a full window of
   *  `numColumns`: counted from the `start` end in steps of `numColumns`, the page at the far end is
   *  moved against that end, so it overlaps its neighbour instead of being short. */
  const pages = $derived.by(() => {
    const total = pagedColumns.length;
    if (!numColumns || total <= numColumns) return [];
    const count = Math.ceil(total / numColumns);
    return Array.from({ length: count }, (_, i): [number, number] => {
      const from =
        start === "first"
          ? Math.min(i * numColumns, total - numColumns)
          : Math.max(0, total - (count - i) * numColumns);
      return [from, from + numColumns];
    });
  });

  // The page belongs to one list of column keys; a different list falls back to the start page.
  const columnKeys = $derived(JSON.stringify(columns.map((col) => col.key)));
  let chosen = $state({ keys: "", page: 0 });
  // Drop a page chosen for other keys, so it can't match again if the keys change back.
  $effect.pre(() => {
    if (chosen.keys !== "" && chosen.keys !== columnKeys) {
      chosen = { keys: "", page: 0 };
    }
  });
  // A page index kept across a change of `numColumns` or `start` is clamped into the new range.
  const page = $derived(
    Math.max(
      0,
      Math.min(
        pages.length - 1,
        chosen.keys === columnKeys
          ? chosen.page
          : start === "first"
            ? 0
            : pages.length - 1,
      ),
    ),
  );

  /** Blank columns that pad a table with fewer than `numColumns` columns after the fixed ones. */
  const blankColumns = $derived(
    numColumns && pagedColumns.length < numColumns
      ? Array.from(
          { length: numColumns - pagedColumns.length },
          (_, i): ColumnDef<T> => ({
            key: `__blank-${i}`,
            label: "",
            render: blankCell,
          }),
        )
      : [],
  );

  const visibleColumns = $derived(
    pages.length === 0
      ? [...columns, ...blankColumns]
      : [
          ...columns.slice(0, fixedCount),
          ...pagedColumns.slice(...pages[page]),
        ],
  );

  /** How many columns page `i` brings into view that the current page doesn't show. */
  function newColumns(i: number): number {
    if (i < 0 || i >= pages.length) return 0;
    const [from, to] = pages[i];
    const [curFrom, curTo] = pages[page];
    return (
      to - from - Math.max(0, Math.min(to, curTo) - Math.max(from, curFrom))
    );
  }

  function cellClass(col: ColumnDef<T>): string {
    return clsx("data-table-cell", alignClass[col.align ?? "left"], col.class);
  }

  function minWidth(i: number): string | undefined {
    if (i === 0) return firstColumnMinWidth;
    return i >= fixedCount ? columnMinWidth : undefined;
  }

  function groupHeading(row: T, i: number): string | undefined {
    if (!groupOf) return undefined;
    const group = groupOf(row);
    return i === 0 || group !== groupOf(rows[i - 1]) ? group : undefined;
  }

  function columnSortDir(key: string): SortDir {
    return sortCol === key ? (sortDir ?? null) : null;
  }

  function cycleSort(key: string) {
    if (!onSortChange) return;
    if (sortCol !== key || sortDir === null) {
      onSortChange(key, "asc");
    } else if (sortDir === "asc") {
      onSortChange(key, "desc");
    } else {
      onSortChange(key, null);
    }
  }
</script>

{#snippet blankCell()}{/snippet}

<!-- Paged: one wrapper holds the controls and the scrolling table, so the controls are as wide as the
     table (`w-fit max-w-full` for "fit") and stay put while the table scrolls sideways. -->
<div
  class={clsx(
    pages.length > 0
      ? width === "fit" && "w-fit max-w-full"
      : "overflow-x-auto",
    extraClass,
  )}
>
  {#if pages.length > 0}
    {@const previous = newColumns(page - 1)}
    {@const next = newColumns(page + 1)}
    <div class="mb-2 flex items-center justify-between gap-3 text-sm">
      <Button
        variant="secondary"
        size="sm"
        disabled={previous === 0}
        data-pager-control
        onclick={() => (chosen = { keys: columnKeys, page: page - 1 })}
        testId="{testId}-previous"
      >
        ‹ Previous
      </Button>
      <Button
        variant="secondary"
        size="sm"
        disabled={next === 0}
        data-pager-control
        onclick={() => (chosen = { keys: columnKeys, page: page + 1 })}
        testId="{testId}-next"
      >
        Next ›
      </Button>
    </div>
  {/if}
  <div class={pages.length > 0 ? "overflow-x-auto" : undefined}>
    <table
      class={clsx("text-sm", width === "full" ? "w-full" : "w-auto")}
      data-testid={testId}
    >
      <thead>
        <tr class="data-table-header">
          {#each visibleColumns as col, i (col.key)}
            {#if col.compare && onSortChange}
              {@const dir = columnSortDir(col.key)}
              <th
                class={cellClass(col)}
                aria-sort={dir ? ariaSort[dir] : "none"}
                style:min-width={minWidth(i)}
                data-testid="{testId}-header-{col.key}"
              >
                {col.label}
                <IconButton
                  icon={dir === "asc"
                    ? "fa-sort-up"
                    : dir === "desc"
                      ? "fa-sort-down"
                      : "fa-sort"}
                  iconClass={dir ? "text-primary" : "text-slate-300"}
                  aria-label="Sort by {col.label}"
                  class="ml-1"
                  onclick={() => cycleSort(col.key)}
                  testId="{testId}-sort-{col.key}"
                />
              </th>
            {:else}
              <th
                class={cellClass(col)}
                style:min-width={minWidth(i)}
                data-testid="{testId}-header-{col.key}"
              >
                {col.label}
              </th>
            {/if}
          {/each}
        </tr>
      </thead>
      <tbody>
        <!-- eslint-disable-next-line svelte/require-each-key -- rows have no key of their own -->
        {#each rows as row, i}
          {@const heading = groupHeading(row, i)}
          {#if heading !== undefined}
            <tr>
              <td
                class="data-table-group data-table-cell"
                colspan={visibleColumns.length}
                data-testid="{testId}-group"
              >
                {heading}
              </td>
            </tr>
          {/if}
          <tr
            class={clsx("data-table-row", rowClass?.(row))}
            data-testid="{testId}-row"
          >
            {#each visibleColumns as col, i (col.key)}
              <td
                class={cellClass(col)}
                style:min-width={minWidth(i)}
                data-testid="{testId}-cell-{col.key}"
              >
                {@render col.render(row)}
              </td>
            {/each}
          </tr>
        {:else}
          {#if emptyMessage}
            <tr class="data-table-row">
              <td
                class="data-table-cell text-muted"
                colspan={visibleColumns.length}
                data-testid="{testId}-empty"
              >
                {emptyMessage}
              </td>
            </tr>
          {/if}
        {/each}
      </tbody>
      {#if footer}
        <tfoot>
          {@render footer()}
        </tfoot>
      {/if}
    </table>
  </div>
</div>
