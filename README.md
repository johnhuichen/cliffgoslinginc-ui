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

The theme defines these colour tokens with defaults: `primary`, `primary-hover`, `primary-border`, `danger`, `danger-hover`, `danger-border`, `border`, `border-subtle` and `muted`. Redefine any of them in the app's own `@theme` block to restyle every component:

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

| Component       | Use                                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `Button`        | Every text button. `variant` primary / secondary / danger, `size` md / sm, `href` for links.                             |
| `IconButton`    | Icon-only utility actions such as copy or close. Takes a Font Awesome `icon` and `aria-label`.                           |
| `ConfirmButton` | A two-click button: the first click arms it ("Delete?"), the second runs `onconfirm`.                                    |
| `Modal`         | A dialog, `size` sm / md / lg, `padded={false}` for edge-to-edge content. Escape, × and a backdrop click call `onclose`. |
| `ConfirmModal`  | A Modal with a message, a confirm button and Cancel, in a form so Enter confirms.                                        |
| `Popover`       | A `trigger` snippet that toggles content shown beside it, closed by a click outside or Escape.                           |
| `HelpTooltip`   | A small "?" button that shows help text in a Popover.                                                                    |
| `Spinner`       | A loading indicator.                                                                                                     |
| `Checkbox`      | A labelled checkbox: `checked` and `onchange(checked)`.                                                                  |
| `TextInput`     | A text input with a bindable `value`; other attributes pass through.                                                     |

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
