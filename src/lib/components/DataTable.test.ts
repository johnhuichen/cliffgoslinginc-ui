import { render, fireEvent, within } from "@testing-library/svelte";
import { describe, it, expect, vi } from "vitest";
import { createRawSnippet } from "svelte";
import DataTable from "./DataTable.svelte";
import type { ColumnDef, SortDir } from "./DataTable.types";

type Row = { id: number; name: string; score: number };

/** Build a render snippet that emits a span with given text content. */
function innerSnippet(getText: (row: Row) => string) {
  return createRawSnippet<[Row]>((getRow) => ({
    render: () => `<span data-testid="cell">${getText(getRow())}</span>`,
  }));
}

const nameCell = innerSnippet((row) => row.name);
const scoreCell = innerSnippet((row) => String(row.score));

const footer = createRawSnippet(() => ({
  render: () => `<tr data-testid="footer-row"><td colspan="2">Total</td></tr>`,
}));

const rows: Row[] = [
  { id: 1, name: "Alpha", score: 30 },
  { id: 2, name: "Beta", score: 10 },
  { id: 3, name: "Gamma", score: 20 },
];

const sortableColumns: ColumnDef<Row>[] = [
  {
    key: "name",
    label: "Name",
    compare: (a, b) => a.name.localeCompare(b.name),
    render: nameCell,
  },
  {
    key: "score",
    label: "Score",
    compare: (a, b) => a.score - b.score,
    render: scoreCell,
  },
];

const plainColumns: ColumnDef<Row>[] = sortableColumns.map((col) => ({
  ...col,
  compare: undefined,
}));

function renderTable(props: Record<string, unknown> = {}) {
  const onSortChange = vi.fn();
  const tableProps: Record<string, unknown> = {
    columns: sortableColumns,
    rows,
    onSortChange,
    ...props,
  };
  const result = render(DataTable, tableProps);
  return { ...result, onSortChange };
}

describe("DataTable — rendering", () => {
  it("renders", () => {
    const { getByTestId } = renderTable();
    expect(getByTestId("data-table")).not.toBeNull();
  });

  it("uses testId as the table's test ID and the prefix of its parts' test IDs", () => {
    const { getByTestId, getAllByTestId, queryByTestId } = renderTable({
      testId: "shares-table",
    });
    expect(getByTestId("shares-table")).not.toBeNull();
    expect(getAllByTestId("shares-table-row")).toHaveLength(3);
    expect(getByTestId("shares-table-sort-name")).not.toBeNull();
    expect(queryByTestId("data-table")).toBeNull();
  });

  it("renders one row per entry, with cells from each column's snippet in column order", () => {
    const { getAllByTestId } = renderTable();
    const cells = getAllByTestId("data-table-row").map((row) =>
      within(row)
        .getAllByTestId("cell")
        .map((cell) => cell.textContent?.trim()),
    );
    expect(cells).toEqual([
      ["Alpha", "30"],
      ["Beta", "10"],
      ["Gamma", "20"],
    ]);
  });

  it("renders no rows when rows is empty", () => {
    const { queryAllByTestId, queryByTestId } = renderTable({ rows: [] });
    expect(queryAllByTestId("data-table-row")).toHaveLength(0);
    expect(queryByTestId("data-table-empty")).toBeNull();
  });

  it("renders emptyMessage in one row spanning every column when rows is empty", () => {
    const { getByTestId, queryAllByTestId } = renderTable({
      rows: [],
      emptyMessage: "No filings",
    });
    const empty = getByTestId("data-table-empty");
    expect(empty.textContent?.trim()).toBe("No filings");
    expect(empty.getAttribute("colspan")).toBe("2");
    expect(queryAllByTestId("data-table-row")).toHaveLength(0);
  });

  it("does not render emptyMessage when there are rows", () => {
    const { queryByTestId } = renderTable({ emptyMessage: "No filings" });
    expect(queryByTestId("data-table-empty")).toBeNull();
  });

  it("adds rowClass's classes to the row it returns them for, and none to the others", () => {
    const { getAllByTestId } = renderTable({
      rowClass: (row: Row) => (row.name === "Beta" ? "highlight" : undefined),
    });
    expect(
      getAllByTestId("data-table-row").map((row) =>
        row.classList.contains("highlight"),
      ),
    ).toEqual([false, true, false]);
  });

  it("renders the footer after the body rows", () => {
    const { getByTestId, getAllByTestId } = renderTable({ footer });
    const footerRow = getByTestId("footer-row");
    const lastBodyRow = getAllByTestId("data-table-row").at(-1)!;
    expect(
      lastBodyRow.compareDocumentPosition(footerRow) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});

describe("DataTable — sort controls", () => {
  it("renders a sort button only for columns with compare", () => {
    const { getByTestId, queryByTestId } = renderTable({
      columns: [sortableColumns[0], plainColumns[1]],
    });
    expect(getByTestId("data-table-sort-name")).not.toBeNull();
    expect(queryByTestId("data-table-sort-score")).toBeNull();
  });

  it("renders no sort buttons without onSortChange", () => {
    const { queryByTestId } = renderTable({ onSortChange: undefined });
    expect(queryByTestId("data-table-sort-name")).toBeNull();
    expect(queryByTestId("data-table-sort-score")).toBeNull();
  });

  it.each<[string | undefined, SortDir | undefined, string, SortDir]>([
    [undefined, undefined, "name", "asc"],
    ["name", "asc", "name", "desc"],
    ["name", "desc", "name", null],
    ["name", null, "name", "asc"],
    ["name", "asc", "score", "asc"],
    ["name", "desc", "score", "asc"],
  ])(
    "with sortCol=%s and sortDir=%s, clicking %s calls onSortChange with direction %s",
    async (sortCol, sortDir, clicked, expectedDir) => {
      const { getByTestId, onSortChange } = renderTable({ sortCol, sortDir });
      await fireEvent.click(getByTestId(`data-table-sort-${clicked}`));
      expect(onSortChange).toHaveBeenCalledOnce();
      expect(onSortChange).toHaveBeenCalledWith(clicked, expectedDir);
    },
  );
});

describe("DataTable — sort state", () => {
  it.each<[string | undefined, SortDir | undefined, string]>([
    [undefined, undefined, "none"],
    ["name", "asc", "ascending"],
    ["name", "desc", "descending"],
    ["name", null, "none"],
    ["score", "asc", "none"],
  ])(
    "with sortCol=%s and sortDir=%s, the name column's aria-sort is %s",
    (sortCol, sortDir, expected) => {
      const { getByTestId } = renderTable({ sortCol, sortDir });
      expect(
        getByTestId("data-table-header-name").getAttribute("aria-sort"),
      ).toBe(expected);
    },
  );

  it("sets no aria-sort on a column that can't be sorted", () => {
    const { getByTestId } = renderTable({
      columns: [sortableColumns[0], plainColumns[1]],
      sortCol: "score",
      sortDir: "asc",
    });
    expect(
      getByTestId("data-table-header-score").hasAttribute("aria-sort"),
    ).toBe(false);
  });
});
