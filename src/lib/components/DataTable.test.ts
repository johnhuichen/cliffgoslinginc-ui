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
  const rerender = result.rerender as (
    props: Record<string, unknown>,
  ) => Promise<void>;
  return { ...result, rerender, onSortChange };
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

describe("DataTable — group headings", () => {
  const groupRows: Row[] = [
    { id: 1, name: "Alpha", score: 1 },
    { id: 2, name: "Beta", score: 1 },
    { id: 3, name: "Gamma", score: 2 },
    { id: 4, name: "Delta", score: 1 },
  ];
  const groupOf = (row: Row) => `Group ${row.score}`;

  /** The table's body in order: heading text for a heading, the name for a row. */
  function bodyOrder(getByTestId: (id: string) => HTMLElement) {
    return Array.from(getByTestId("data-table").querySelectorAll("tbody tr"))
      .map((tr) => tr as HTMLElement)
      .map((tr) =>
        tr.dataset.testid === "data-table-row"
          ? (within(tr).getAllByTestId("cell")[0].textContent ?? "").trim()
          : (tr.textContent ?? "").trim(),
      );
  }

  it("renders no headings without groupOf", () => {
    const { queryAllByTestId } = renderTable({ rows: groupRows });
    expect(queryAllByTestId("data-table-group")).toHaveLength(0);
  });

  it("puts a heading before the first row and before each change of group, in the caller's order", () => {
    const { getByTestId } = renderTable({ rows: groupRows, groupOf });
    expect(bodyOrder(getByTestId)).toEqual([
      "Group 1",
      "Alpha",
      "Beta",
      "Group 2",
      "Gamma",
      "Group 1",
      "Delta",
    ]);
  });

  it("renders no heading when there are no rows", () => {
    const { queryAllByTestId } = renderTable({ rows: [], groupOf });
    expect(queryAllByTestId("data-table-group")).toHaveLength(0);
  });

  it("spans every column", () => {
    const { getAllByTestId } = renderTable({ rows: groupRows, groupOf });
    for (const heading of getAllByTestId("data-table-group")) {
      expect(heading.getAttribute("colspan")).toBe("2");
    }
  });
});

describe("DataTable — paging", () => {
  const labelCell = (key: string) =>
    createRawSnippet<[Row]>(() => ({
      render: () => `<span>${key}</span>`,
    }));

  /** A label column plus `count` paged columns named c1..c<count>, labelled "L<n>". */
  function makeColumns(count: number): ColumnDef<Row>[] {
    return [
      { key: "name", label: "Name", render: nameCell },
      ...Array.from({ length: count }, (_, i) => ({
        key: `c${i + 1}`,
        label: `L${i + 1}`,
        render: labelCell(`c${i + 1}`),
      })),
    ];
  }

  const shown = (getByTestId: (id: string) => HTMLElement) =>
    Array.from(
      getByTestId("data-table").querySelectorAll("thead [data-testid]"),
    ).map((th) =>
      th.getAttribute("data-testid")!.replace("data-table-header-", ""),
    );

  it("with start first, counts full windows from the first column and overlaps on the far page", async () => {
    const { getByTestId } = renderTable({
      columns: makeColumns(21),
      numColumns: 6,
    });
    const pages: string[][] = [];
    for (let i = 0; i < 4; i++) {
      pages.push(shown(getByTestId).slice(1));
      if (i < 3) await fireEvent.click(getByTestId("data-table-next"));
    }
    expect(pages.map((p) => `${p[0]}-${p[5]}`)).toEqual([
      "c1-c6",
      "c7-c12",
      "c13-c18",
      "c16-c21",
    ]);
    expect(pages.every((p) => p.length === 6)).toBe(true);
    expect(shown(getByTestId)[0]).toBe("name");
  });

  it("with start last, opens on the last page and the oldest page overlaps its neighbour", async () => {
    const { getByTestId } = renderTable({
      columns: makeColumns(21),
      numColumns: 6,
      start: "last",
    });
    const pages: string[][] = [];
    for (let i = 0; i < 4; i++) {
      pages.push(shown(getByTestId).slice(1));
      if (i < 3) await fireEvent.click(getByTestId("data-table-previous"));
    }
    expect(pages.map((p) => `${p[0]}-${p[5]}`)).toEqual([
      "c16-c21",
      "c10-c15",
      "c4-c9",
      "c1-c6",
    ]);
    expect(pages.every((p) => p.length === 6)).toBe(true);
  });

  it("disables Previous on the first page for start first", () => {
    const { getByTestId } = renderTable({
      columns: makeColumns(8),
      numColumns: 3,
    });
    expect(
      (getByTestId("data-table-previous") as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("has no range text", () => {
    const { queryByTestId, container } = renderTable({
      columns: makeColumns(8),
      numColumns: 3,
    });
    expect(queryByTestId("data-table-range")).toBeNull();
    expect(container.textContent).not.toContain("Showing");
  });

  it.each(["fit", "full"])(
    "puts the controls and the table in one wrapper with width %s",
    (width) => {
      const { getByTestId } = renderTable({
        columns: makeColumns(8),
        numColumns: 3,
        width,
      });
      const table = getByTestId("data-table");
      const wrapper = getByTestId("data-table-previous").closest(
        "div:has(> div > table)",
      ) as HTMLElement;
      expect(wrapper).not.toBeNull();
      expect(wrapper.contains(getByTestId("data-table-next"))).toBe(true);
      expect(wrapper.contains(table)).toBe(true);
      // Only the table scrolls sideways; the controls are outside the scroller.
      const scroller = table.parentElement as HTMLElement;
      expect(scroller.classList).toContain("overflow-x-auto");
      expect(scroller.contains(getByTestId("data-table-previous"))).toBe(false);
      expect(wrapper.classList).not.toContain("overflow-x-auto");
      // Fit: the wrapper follows the table's width, capped at the container's.
      expect(wrapper.classList.contains("w-fit")).toBe(width === "fit");
      expect(wrapper.classList.contains("max-w-full")).toBe(width === "fit");
    },
  );

  it("keeps the single scrolling wrapper for a table without paging", () => {
    const { getByTestId } = renderTable({
      columns: makeColumns(2),
      numColumns: 3,
      width: "fit",
      class: "mt-4",
    });
    const wrapper = getByTestId("data-table").closest(
      ".overflow-x-auto",
    ) as HTMLElement;
    expect(wrapper.classList).toContain("mt-4");
    expect(wrapper.classList).not.toContain("w-fit");
  });

  it("marks both buttons with data-pager-control", () => {
    const { getByTestId } = renderTable({
      columns: makeColumns(8),
      numColumns: 3,
    });
    expect(
      getByTestId("data-table-previous").hasAttribute("data-pager-control"),
    ).toBe(true);
    expect(
      getByTestId("data-table-next").hasAttribute("data-pager-control"),
    ).toBe(true);
  });

  it("renders cells only for the visible columns", () => {
    const { getAllByTestId, queryByTestId } = renderTable({
      columns: makeColumns(8),
      numColumns: 3,
    });
    expect(getAllByTestId("data-table-cell-c1")).toHaveLength(3);
    expect(queryByTestId("data-table-cell-c4")).toBeNull();
    expect(getAllByTestId("data-table-cell-name")).toHaveLength(3);
  });

  it.each<[number, number | undefined]>([
    [3, 3],
    [8, undefined],
  ])(
    "shows every column, no blanks and no controls with %i paged columns and numColumns %s",
    (count, numColumns) => {
      const { getByTestId, queryByTestId } = renderTable({
        columns: makeColumns(count),
        numColumns,
      });
      expect(shown(getByTestId)).toHaveLength(count + 1);
      expect(queryByTestId("data-table-previous")).toBeNull();
      expect(queryByTestId("data-table-next")).toBeNull();
    },
  );

  it("returns to the start page when the column keys change, but not for a rebuilt array with the same keys", async () => {
    const { getByTestId, rerender } = renderTable({
      columns: makeColumns(8),
      numColumns: 3,
    });
    await fireEvent.click(getByTestId("data-table-next"));
    expect(shown(getByTestId)).toEqual(["name", "c4", "c5", "c6"]);

    await rerender({ columns: makeColumns(8) });
    expect(shown(getByTestId)).toEqual(["name", "c4", "c5", "c6"]);

    await rerender({ columns: makeColumns(9) });
    expect(shown(getByTestId)).toEqual(["name", "c1", "c2", "c3"]);
  });

  it("does not bring back an old page when the column keys change back", async () => {
    const { getByTestId, rerender } = renderTable({
      columns: makeColumns(8),
      numColumns: 3,
    });
    await fireEvent.click(getByTestId("data-table-next"));
    await rerender({ columns: makeColumns(9) });
    await rerender({ columns: makeColumns(8) });
    expect(shown(getByTestId)).toEqual(["name", "c1", "c2", "c3"]);
  });

  it("returns to the last page for start last when the column keys change", async () => {
    const { getByTestId, rerender } = renderTable({
      columns: makeColumns(8),
      numColumns: 3,
      start: "last",
    });
    await fireEvent.click(getByTestId("data-table-previous"));
    await rerender({ columns: makeColumns(9) });
    expect(shown(getByTestId)).toEqual(["name", "c7", "c8", "c9"]);
  });

  describe("with fewer columns than numColumns", () => {
    const blankRender = () =>
      renderTable({
        columns: makeColumns(2),
        numColumns: 5,
        columnMinWidth: "6rem",
        groupOf: () => "All",
      });

    it("adds blank columns on the right and no controls", () => {
      const { getByTestId, queryByTestId } = blankRender();
      expect(shown(getByTestId)).toEqual([
        "name",
        "c1",
        "c2",
        "__blank-0",
        "__blank-1",
        "__blank-2",
      ]);
      expect(queryByTestId("data-table-previous")).toBeNull();
      expect(queryByTestId("data-table-next")).toBeNull();
    });

    it("gives blank columns an empty header, empty cells and no sort button", () => {
      const { getByTestId, getAllByTestId, queryByTestId } = renderTable({
        columns: makeColumns(1).map((col) => ({ ...col, compare: () => 0 })),
        numColumns: 3,
      });
      expect(getByTestId("data-table-sort-c1")).not.toBeNull();
      expect(getByTestId("data-table-header-__blank-0").textContent).toBe("");
      expect(queryByTestId("data-table-sort-__blank-0")).toBeNull();
      expect(queryByTestId("data-table-sort-__blank-1")).toBeNull();
      const cells = getAllByTestId("data-table-cell-__blank-1");
      expect(cells).toHaveLength(rows.length);
      expect(cells.every((cell) => cell.textContent === "")).toBe(true);
    });

    it("gives blank columns the columnMinWidth", () => {
      const { getByTestId, getAllByTestId } = blankRender();
      expect(getByTestId("data-table-header-__blank-2").style.minWidth).toBe(
        "6rem",
      );
      expect(
        getAllByTestId("data-table-cell-__blank-0").map(
          (cell) => cell.style.minWidth,
        ),
      ).toEqual(["6rem", "6rem", "6rem"]);
    });

    it("spans group headings and emptyMessage over the blank columns", async () => {
      const { getByTestId, getAllByTestId, rerender } = blankRender();
      expect(
        getAllByTestId("data-table-group")[0].getAttribute("colspan"),
      ).toBe("6");
      await rerender({ rows: [], emptyMessage: "None" });
      expect(getByTestId("data-table-empty").getAttribute("colspan")).toBe("6");
    });

    it("pads a table with no paged columns at all", () => {
      const { getByTestId } = renderTable({
        columns: makeColumns(0),
        numColumns: 2,
      });
      expect(shown(getByTestId)).toEqual(["name", "__blank-0", "__blank-1"]);
    });
  });

  it("clamps the page when numColumns shrinks the page count", async () => {
    const { getByTestId, rerender } = renderTable({
      columns: makeColumns(21),
      numColumns: 6,
    });
    for (let i = 0; i < 3; i++) {
      await fireEvent.click(getByTestId("data-table-next"));
    }
    expect(shown(getByTestId)).toEqual(
      ["name"].concat(Array.from({ length: 6 }, (_, i) => `c${i + 16}`)),
    );

    await rerender({ numColumns: 10 });
    expect(shown(getByTestId)).toEqual(
      ["name"].concat(Array.from({ length: 10 }, (_, i) => `c${i + 12}`)),
    );
  });

  it("spans emptyMessage and group headings over the visible columns", () => {
    const columns = makeColumns(8);
    const { getByTestId, getAllByTestId, rerender } = renderTable({
      columns,
      numColumns: 3,
      groupOf: () => "All",
    });
    expect(getAllByTestId("data-table-group")[0].getAttribute("colspan")).toBe(
      "4",
    );
    return rerender({ rows: [], emptyMessage: "None" }).then(() => {
      expect(getByTestId("data-table-empty").getAttribute("colspan")).toBe("4");
    });
  });

  it("keeps sorting working for a column on another page", async () => {
    const columns = makeColumns(8).map((col) =>
      col.key === "c5" ? { ...col, compare: () => 0 } : col,
    );
    const { getByTestId, onSortChange } = renderTable({
      columns,
      numColumns: 3,
      sortCol: "c5",
      sortDir: "asc",
    });
    await fireEvent.click(getByTestId("data-table-next"));
    expect(getByTestId("data-table-header-c5").getAttribute("aria-sort")).toBe(
      "ascending",
    );
    await fireEvent.click(getByTestId("data-table-sort-c5"));
    expect(onSortChange).toHaveBeenCalledWith("c5", "desc");
  });
});

describe("DataTable — column minimum widths", () => {
  function makeColumns(count: number): ColumnDef<Row>[] {
    return [
      { key: "name", label: "Name", render: nameCell },
      ...Array.from({ length: count }, (_, i) => ({
        key: `c${i + 1}`,
        label: `L${i + 1}`,
        render: nameCell,
      })),
    ];
  }

  const minWidths = (cells: HTMLElement[]) =>
    cells.map((cell) => cell.style.minWidth);

  it("sets firstColumnMinWidth on the first column's header and cells only", () => {
    const { getByTestId, getAllByTestId } = renderTable({
      columns: makeColumns(2),
      firstColumnMinWidth: "14rem",
    });
    expect(getByTestId("data-table-header-name").style.minWidth).toBe("14rem");
    expect(minWidths(getAllByTestId("data-table-cell-name"))).toEqual([
      "14rem",
      "14rem",
      "14rem",
    ]);
    expect(getByTestId("data-table-header-c1").style.minWidth).toBe("");
    expect(minWidths(getAllByTestId("data-table-cell-c2"))).toEqual([
      "",
      "",
      "",
    ]);
  });

  it("sets columnMinWidth on every column but the first", () => {
    const { getByTestId, getAllByTestId } = renderTable({
      columns: makeColumns(2),
      columnMinWidth: "6.5rem",
    });
    expect(getByTestId("data-table-header-name").style.minWidth).toBe("");
    expect(getByTestId("data-table-header-c1").style.minWidth).toBe("6.5rem");
    expect(getByTestId("data-table-header-c2").style.minWidth).toBe("6.5rem");
    expect(minWidths(getAllByTestId("data-table-cell-name"))).toEqual([
      "",
      "",
      "",
    ]);
    expect(minWidths(getAllByTestId("data-table-cell-c1"))).toEqual([
      "6.5rem",
      "6.5rem",
      "6.5rem",
    ]);
  });

  it.each(["full", "fit"])("applies with width %s", (width) => {
    const { getByTestId } = renderTable({
      columns: makeColumns(1),
      width,
      firstColumnMinWidth: "10rem",
      columnMinWidth: "5rem",
    });
    expect(getByTestId("data-table-header-name").style.minWidth).toBe("10rem");
    expect(getByTestId("data-table-header-c1").style.minWidth).toBe("5rem");
  });

  it("applies to the visible columns when paging", async () => {
    const { getByTestId, getAllByTestId } = renderTable({
      columns: makeColumns(5),
      numColumns: 2,
      firstColumnMinWidth: "10rem",
      columnMinWidth: "5rem",
    });
    await fireEvent.click(getByTestId("data-table-next"));
    expect(getByTestId("data-table-header-name").style.minWidth).toBe("10rem");
    expect(getByTestId("data-table-header-c3").style.minWidth).toBe("5rem");
    expect(minWidths(getAllByTestId("data-table-cell-c4"))).toEqual([
      "5rem",
      "5rem",
      "5rem",
    ]);
  });

  it("leaves group headings without a min-width", () => {
    const { getAllByTestId } = renderTable({
      columns: makeColumns(1),
      groupOf: () => "G",
      firstColumnMinWidth: "10rem",
      columnMinWidth: "5rem",
    });
    expect(getAllByTestId("data-table-group")[0].style.minWidth).toBe("");
  });

  it("keeps the widths on the same columns after sorting", async () => {
    const { getByTestId, rerender } = renderTable({
      columns: sortableColumns,
      firstColumnMinWidth: "10rem",
      columnMinWidth: "5rem",
    });
    await rerender({ sortCol: "score", sortDir: "desc" });
    expect(getByTestId("data-table-header-name").style.minWidth).toBe("10rem");
    expect(getByTestId("data-table-header-score").style.minWidth).toBe("5rem");
  });

  it("sets no min-width without the props", () => {
    const { getByTestId } = renderTable({ columns: makeColumns(1) });
    expect(getByTestId("data-table-header-name").style.minWidth).toBe("");
    expect(getByTestId("data-table-header-c1").style.minWidth).toBe("");
  });
});

describe("DataTable — fixedColumns", () => {
  const cell = createRawSnippet<[Row]>(() => ({
    render: () => `<span>x</span>`,
  }));

  /** `name` and `op` (a narrow operator column), then `count` paged columns c1..c<count>. */
  function makeColumns(count: number): ColumnDef<Row>[] {
    return [
      { key: "name", label: "Name", render: nameCell },
      { key: "op", label: "", class: "w-6", render: cell },
      ...Array.from({ length: count }, (_, i) => ({
        key: `c${i + 1}`,
        label: `L${i + 1}`,
        render: cell,
      })),
    ];
  }

  const shown = (getByTestId: (id: string) => HTMLElement) =>
    Array.from(
      getByTestId("data-table").querySelectorAll("thead [data-testid]"),
    ).map((th) =>
      th.getAttribute("data-testid")!.replace("data-table-header-", ""),
    );

  it("shows both fixed columns on every page and pages only the columns after them", async () => {
    const { getByTestId } = renderTable({
      columns: makeColumns(7),
      fixedColumns: 2,
      numColumns: 3,
    });
    expect(shown(getByTestId)).toEqual(["name", "op", "c1", "c2", "c3"]);
    await fireEvent.click(getByTestId("data-table-next"));
    expect(shown(getByTestId)).toEqual(["name", "op", "c4", "c5", "c6"]);
    await fireEvent.click(getByTestId("data-table-next"));
    // The far page is a full window that overlaps its neighbour.
    expect(shown(getByTestId)).toEqual(["name", "op", "c5", "c6", "c7"]);
    expect((getByTestId("data-table-next") as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("counts pages from the columns after the fixed ones, from the last end", async () => {
    const { getByTestId } = renderTable({
      columns: makeColumns(7),
      fixedColumns: 2,
      numColumns: 3,
      start: "last",
    });
    expect(shown(getByTestId)).toEqual(["name", "op", "c5", "c6", "c7"]);
    await fireEvent.click(getByTestId("data-table-previous"));
    expect(shown(getByTestId)).toEqual(["name", "op", "c2", "c3", "c4"]);
    await fireEvent.click(getByTestId("data-table-previous"));
    expect(shown(getByTestId)).toEqual(["name", "op", "c1", "c2", "c3"]);
    expect(
      (getByTestId("data-table-previous") as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("does not page when the columns after the fixed ones fit numColumns", () => {
    const { getByTestId, queryByTestId } = renderTable({
      columns: makeColumns(3),
      fixedColumns: 2,
      numColumns: 3,
    });
    expect(shown(getByTestId)).toEqual(["name", "op", "c1", "c2", "c3"]);
    expect(queryByTestId("data-table-previous")).toBeNull();
    expect(queryByTestId("data-table-next")).toBeNull();
  });

  it("pads with blank columns up to numColumns after the fixed ones", () => {
    const { getByTestId } = renderTable({
      columns: makeColumns(2),
      fixedColumns: 2,
      numColumns: 4,
    });
    expect(shown(getByTestId)).toEqual([
      "name",
      "op",
      "c1",
      "c2",
      "__blank-0",
      "__blank-1",
    ]);
  });

  it("applies firstColumnMinWidth to the first column and columnMinWidth to the paged columns only", async () => {
    const { getByTestId } = renderTable({
      columns: makeColumns(4),
      fixedColumns: 2,
      numColumns: 2,
      firstColumnMinWidth: "10rem",
      columnMinWidth: "5rem",
    });
    const widths = () =>
      shown(getByTestId).map(
        (key) => getByTestId(`data-table-header-${key}`).style.minWidth,
      );
    expect(widths()).toEqual(["10rem", "", "5rem", "5rem"]);
    await fireEvent.click(getByTestId("data-table-next"));
    expect(widths()).toEqual(["10rem", "", "5rem", "5rem"]);
  });

  it("gives blank padding columns columnMinWidth and the other fixed column none", () => {
    const { getByTestId } = renderTable({
      columns: makeColumns(1),
      fixedColumns: 2,
      numColumns: 2,
      columnMinWidth: "5rem",
    });
    expect(getByTestId("data-table-header-op").style.minWidth).toBe("");
    expect(getByTestId("data-table-header-__blank-0").style.minWidth).toBe(
      "5rem",
    );
  });

  it("makes group headings span every shown column", async () => {
    const { getByTestId, getAllByTestId } = renderTable({
      columns: makeColumns(7),
      fixedColumns: 2,
      numColumns: 3,
      groupOf: () => "G",
    });
    expect(getAllByTestId("data-table-group")[0].getAttribute("colspan")).toBe(
      "5",
    );
    await fireEvent.click(getByTestId("data-table-next"));
    expect(getAllByTestId("data-table-group")[0].getAttribute("colspan")).toBe(
      "5",
    );
  });

  it("with fixedColumns 3, keeps three columns and pages the rest", async () => {
    const columns = [
      ...makeColumns(5).slice(0, 2),
      { key: "extra", label: "E", render: cell },
      ...makeColumns(5).slice(2),
    ];
    const { getByTestId } = renderTable({
      columns,
      fixedColumns: 3,
      numColumns: 2,
    });
    await fireEvent.click(getByTestId("data-table-next"));
    expect(shown(getByTestId)).toEqual(["name", "op", "extra", "c3", "c4"]);
  });

  it("matches fixedColumns 1 when the prop is left out", () => {
    const withDefault = renderTable({ columns: makeColumns(5), numColumns: 3 });
    const before = shown(withDefault.getByTestId);
    withDefault.unmount();
    const explicit = renderTable({
      columns: makeColumns(5),
      numColumns: 3,
      fixedColumns: 1,
    });
    expect(shown(explicit.getByTestId)).toEqual(before);
    // `op` is an ordinary paged column here, so it takes a place in the window.
    expect(before).toEqual(["name", "op", "c1", "c2"]);
  });
});
