import type { Snippet } from "svelte";

export type TabItem = {
  /** Unique within the tabs; the tabs' `value` is one of these. */
  id: string;
  label: string;
  /** The tab's panel. */
  content: Snippet;
};
