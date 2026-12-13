<script lang="ts" generics="T">
  import type { Snippet } from "svelte";
  import { clsx } from "clsx";

  import type { ColumnDef, SortDir } from "./DataTable.types";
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
    /** Appended to the scrolling wrapper's classes, for layout such as `mt-4`. */
    class?: string;
    /** The table's test ID and the prefix of its parts': `<testId>-row`, `-header-<key>`, `-cell-<key>`, `-sort-<key>` and `-empty`. */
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

  function cellClass(col: ColumnDef<T>): string {
    return clsx("data-table-cell", alignClass[col.align ?? "left"], col.class);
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

<div class="overflow-x-auto {extraClass}">
  <table
    class={clsx("text-sm", width === "full" ? "w-full" : "w-auto")}
    data-testid={testId}
  >
    <thead>
      <tr class="data-table-header">
        {#each columns as col (col.key)}
          {#if col.compare && onSortChange}
            {@const dir = columnSortDir(col.key)}
            <th
              class={cellClass(col)}
              aria-sort={dir ? ariaSort[dir] : "none"}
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
            <th class={cellClass(col)} data-testid="{testId}-header-{col.key}">
              {col.label}
            </th>
          {/if}
        {/each}
      </tr>
    </thead>
    <tbody>
      <!-- eslint-disable-next-line svelte/require-each-key -- rows have no key of their own -->
      {#each rows as row}
        <tr
          class={clsx("data-table-row", rowClass?.(row))}
          data-testid="{testId}-row"
        >
          {#each columns as col (col.key)}
            <td class={cellClass(col)} data-testid="{testId}-cell-{col.key}">
              {@render col.render(row)}
            </td>
          {/each}
        </tr>
      {:else}
        {#if emptyMessage}
          <tr class="data-table-row">
            <td
              class="data-table-cell text-muted"
              colspan={columns.length}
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
