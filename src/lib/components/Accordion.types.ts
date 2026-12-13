import type { Snippet } from "svelte";

export type AccordionItem = {
  /** Unique within the accordion; the accordion's `open` lists these. */
  id: string;
  title: string;
  content: Snippet;
};
