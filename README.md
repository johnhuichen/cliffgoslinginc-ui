# @cliffgoslinginc/ui

Svelte 5 components shared by Tenable, forge and Burn After, styled with Tailwind 4 and Font Awesome 7.

## Install

Add the package from a GitHub tag. npm builds it through its `prepare` script on install.

```json
"dependencies": {
  "@cliffgoslinginc/ui": "github:johnhuichen/cliffgoslinginc-ui#v0.1.0"
}
```

The app must also have `svelte` 5, `tailwindcss` 4 and `@fortawesome/fontawesome-free` 7 installed; they are peer dependencies.

## Set up the theme

In the app's main CSS file, import the theme after Tailwind and Font Awesome, and add a `@source` line so Tailwind generates the classes the components use. The `@source` path is relative to the CSS file; this one is for `src/app.css`.

```css
@import "tailwindcss";
@import "@fortawesome/fontawesome-free/css/all.min.css";
@import "@cliffgoslinginc/ui/theme.css";

@source "../node_modules/@cliffgoslinginc/ui/dist";
```

The theme defines these colour tokens with defaults: `primary`, `primary-hover`, `primary-border`, `danger`, `danger-hover`, `danger-border`, `success`, `warning`, `border`, `border-subtle` and `muted`, plus `chart-1` to `chart-6` for chart series. Redefine any of them in the app's own `@theme` block to restyle every component:

```css
@theme {
  --color-primary: var(--color-violet-600);
  --color-primary-hover: var(--color-violet-700);
  --color-primary-border: var(--color-violet-700);
}
```

## Use a component

```svelte
<script lang="ts">
  import { Button } from "@cliffgoslinginc/ui";
</script>

<Button variant="secondary" size="sm" onclick={save}>Save</Button>
```

Every component takes a `class` for layout such as margins, and a `testId` that sets its `data-testid`.

| Component          | Use                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`           | Every text button. `variant` primary / secondary / danger, `size` md / sm, `href` for links.                                                                                                                                                                                                                                                                                                     |
| `IconButton`       | Icon-only utility actions such as copy or close. Takes a Font Awesome `icon` and `aria-label`.                                                                                                                                                                                                                                                                                                   |
| `ConfirmButton`    | A two-click button: the first click arms it ("Delete?"), the second runs `onconfirm`.                                                                                                                                                                                                                                                                                                            |
| `Modal`            | A dialog, `size` sm / md / lg, `padded={false}` for edge-to-edge content. Escape, × and a backdrop click call `onclose`.                                                                                                                                                                                                                                                                         |
| `ConfirmModal`     | A Modal with a message, a confirm button and Cancel, in a form so Enter confirms.                                                                                                                                                                                                                                                                                                                |
| `Popover`          | A `trigger` snippet that toggles content shown beside it, closed by a click outside or Escape. Optional bindable `open`, `placement` and `padded={false}`.                                                                                                                                                                                                                                       |
| `HelpTooltip`      | A small "i" button that opens help text in a Popover on click. For longer explanations, which can hold links.                                                                                                                                                                                                                                                                                    |
| `Tooltip`          | A short `text` label for the element it wraps, shown on hover and focus. `placement` above (default) / below / beside; above and below switch sides when the label doesn't fit.                                                                                                                                                                                                                  |
| `ToastStack`       | Shows a `ToastStore`'s toasts stacked in the bottom-right corner, each with a dismiss button.                                                                                                                                                                                                                                                                                                    |
| `DataTable`        | A table of `ColumnDef<Row>` columns rendered by snippets, with optional three-state sorting, `rowClass`, a footer, column paging and padding (`numColumns`, `start`, `fixedColumns`) and group headings (`groupOf`).                                                                                                                                                                             |
| `Spinner`          | A loading indicator.                                                                                                                                                                                                                                                                                                                                                                             |
| `Checkbox`         | A labelled checkbox: `checked` and `onchange(checked)`.                                                                                                                                                                                                                                                                                                                                          |
| `TextInput`        | A text input with a bindable `value`; other attributes pass through.                                                                                                                                                                                                                                                                                                                             |
| `Textarea`         | TextInput for multi-line text, with optional `onsubmit` (Ctrl+Enter or Cmd+Enter) and `oncancel` (Escape). Plain Enter starts a new line.                                                                                                                                                                                                                                                        |
| `Select`           | A native select styled like TextInput: `options` (`SelectOption[]`), a bindable `value` and an optional disabled `placeholder`.                                                                                                                                                                                                                                                                  |
| `Switch`           | An on/off toggle: `label`, `checked` and `onchange(checked)`.                                                                                                                                                                                                                                                                                                                                    |
| `MultiSeriesChart` | A line chart of several `series` (`name` and `points` of `{ x, y }`, a null `y` is not drawn), each with a dashed Theil–Sen exponential fit through its points above zero and a footnote of its growth per year. Optional `xLabel`, `formatValue`, `formatTick`, `tooltipDetail(x)` (HTML) and `height`. Series colours are `--color-chart-1` to `-6`. `theilSenExponentialFit` is exported too. |
| `Slider`           | A native range input for a number: `value`, `min`, `max`, optional `step` and `formatValue` for the min and max shown beside the track and the current value shown under the thumb, `label` as its accessible name, and `onchange(value)` as the thumb moves.                                                                                                                                    |
| `Field`            | Wraps one TextInput, Textarea, Select or Checkbox with a `label`, optional `hint` and `error`, linked for screen readers.                                                                                                                                                                                                                                                                        |
| `RadioGroup`       | A `legend` and `options` (`SelectOption[]`) with one selected through a bindable `value`. Arrow keys move the selection.                                                                                                                                                                                                                                                                         |
| `CopyField`        | A read-only `value` with a button that copies it to the clipboard and shows a check for 2 seconds.                                                                                                                                                                                                                                                                                               |
| `Badge`            | A small label, `variant` neutral / primary / success / warning / danger.                                                                                                                                                                                                                                                                                                                         |
| `Alert`            | An inline message box, `variant` info / success / warning / danger, with an optional `title` and, given `ondismiss`, a × button.                                                                                                                                                                                                                                                                 |
| `Card`             | A bordered container with optional `header` and `footer` snippets.                                                                                                                                                                                                                                                                                                                               |
| `Accordion`        | Collapsible `<details>` sections from `items` (`AccordionItem[]`), with a bindable `open` list of ids. `single` keeps one open at a time.                                                                                                                                                                                                                                                        |
| `Tabs`             | A tab bar with a panel per tab from `items` (`TabItem[]`), with a bindable `value` (the selected id). Arrow keys, Home and End move it.                                                                                                                                                                                                                                                          |
| `DropdownMenu`     | A `trigger` snippet that opens a menu of `items` (`MenuItem[]`: actions and links) below it. Arrow keys move between items; choosing one, a click outside or Escape closes it.                                                                                                                                                                                                                   |

## Label an input with Field

Field's `children` snippet receives the `id` and ARIA attributes to spread on the input:

```svelte
<Field label="Email" hint="We never share it." error={emailError}>
  {#snippet children(control)}
    <TextInput {...control} type="email" bind:value={email} />
  {/snippet}
</Field>
```

A Checkbox in a Field is named by both Field's label and its own text.

## Open a DropdownMenu from a button

DropdownMenu's `trigger` snippet receives the `id` and ARIA attributes to spread on the button:

```svelte
<DropdownMenu items={[{ label: "Sign out", onselect: signOut }]}>
  {#snippet trigger(props)}
    <IconButton icon="fa-user" aria-label="Account" {...props} />
  {/snippet}
</DropdownMenu>
```

## Tooltip or HelpTooltip

Tooltip names or completes something already on screen: an icon button's action ("Copy link") or the full text of a truncated cell. It shows while its element is hovered or focused, disappears when the pointer or focus leaves, and can't be clicked. HelpTooltip explains something: it adds an "i" button that opens a panel on click and stays open until a click outside or Escape, so the text can be long and hold links.

```svelte
<Tooltip text="Copy link">
  <IconButton icon="fa-copy" aria-label="Copy link" onclick={copy} />
</Tooltip>
```

## Show toasts

An app creates one `ToastStore`, renders it once with `ToastStack` (in the root layout, say) and pushes to it from anywhere:

```ts
// src/lib/toasts.svelte.ts
import { ToastStore } from "@cliffgoslinginc/ui";

export const toasts = new ToastStore(); // or new ToastStore({ maxCount: 5, autoDismissMs: 10_000 })
```

```svelte
<ToastStack store={toasts} />
```

`toasts.push("error", "Couldn't save")` adds a toast (`info`, `warning` or `error`), newest on top. Each dismisses itself after `autoDismissMs` (default 60 seconds), and a push beyond `maxCount` (default 10) drops the oldest. `toasts.dismiss(id)` removes one.

## Sort a DataTable

DataTable shows sort buttons on columns with a `compare` when it's given `onSortChange`. A click cycles the column through ascending, descending and unsorted, and calls `onSortChange(col, dir)`; the app keeps `sortCol` and `sortDir` and passes `rows` already sorted.

## Page the columns and group the rows of a DataTable

```svelte
<DataTable
  {columns}
  {rows}
  numColumns={6}
  start="last"
  groupOf={(row) => row.statement}
/>
```

With `numColumns` set, DataTable always shows exactly that many columns after the fixed ones, so tables with the same widths are the same width.

`fixedColumns` (default `1`) is how many leading columns are always shown and never paged. Paging, blank padding and the page ranges count only the columns after them, so with `fixedColumns={2}` a narrow operator column after the row labels stays on every page and takes no year's place. Set its width with its `class` (for example `w-6`).

**More columns than `numColumns`:** it pages through them in full windows of `numColumns`, with a row above the table holding a "‹ Previous n" button and a "Next n ›" button. The row is as wide as the table: with `width="fit"` Previous lines up with the table's left edge and Next with its right edge. When the table is wider than its container it scrolls sideways under the row, and the row stays in view at the container's width. The fixed columns always show. `start` (`"first"` by default, or `"last"`) is the end the table opens on and the end the pages are counted from, in steps of `numColumns`. The page at the far end is also a full window, so it overlaps its neighbour instead of being short. With 21 columns after the fixed ones, `numColumns={6}` and `start="last"`, the pages show columns 16–21, 10–15, 4–9 and 1–6 (the last shares 4–6 with the one before it); with `start="first"` they show 1–6, 7–12, 13–18 and 16–21. The number on a button is how many columns that page brings into view that the current page doesn't show: on the page showing 4–9, Previous says "Previous 3" because columns 1–3 come into view. A button with no page in its direction is disabled and shows no number. The table returns to its start page when the list of column keys changes.

**`numColumns` columns or fewer:** there is no paging and no controls. The table shows its columns, then blank columns on the right to make up `numColumns` after the fixed ones, so it is as wide as a full page of a paged table with the same widths. A blank column has an empty header and empty cells, takes `columnMinWidth` like any other column and has no sort button. Group headings and `emptyMessage` span the blank columns. Blank columns use the keys `__blank-0`, `__blank-1` and so on, so their test IDs are `<testId>-header-__blank-0` and `<testId>-cell-__blank-0`.

Without `numColumns` the table shows every column.

`groupOf` adds a full-width heading row before the first row and before each row whose group differs from the previous row's. Rows keep the order given, so a group that comes back gets another heading. The headings span the visible columns, blank ones included.

The two pager buttons carry `data-pager-control`. An app that exports the page from the DOM can remove `[data-pager-control]` elements. Test IDs: `<testId>-previous`, `<testId>-next` and `<testId>-group`.

## Line up the columns of several DataTables

```svelte
<DataTable
  columns={incomeColumns}
  {rows}
  firstColumnMinWidth="14rem"
  columnMinWidth="6.5rem"
/>
<DataTable
  columns={balanceColumns}
  rows={balanceRows}
  firstColumnMinWidth="14rem"
  columnMinWidth="6.5rem"
/>
```

`firstColumnMinWidth` sets `min-width` on the first column's header and cells (the row labels), and `columnMinWidth` sets it on the paged columns' (those after the `fixedColumns`). The other fixed columns get no `min-width` and take their width from their `class`. Both take a CSS length. A column is still wider when its content needs it. Two tables given the same two values and the same number of columns are the same width and line up column by column. They work with paging, sorting and both `width` values; group headings are unaffected.

## Develop

```sh
npm install
npm run dev           # demo page showing every component
npm run check
npm run lint
npm run format:check
npm test
npm run package       # builds dist/
```

The demo page lives in `src/routes` and isn't part of the package.
