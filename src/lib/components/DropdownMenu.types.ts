export type MenuItem = {
  label: string;
  /** A Font Awesome solid icon shown before the label, such as `fa-gear`. */
  icon?: string;
  /** Renders the item as a link to this address. */
  href?: string;
  /** Called when the item is chosen, before the menu closes. */
  onselect?: () => void;
  /** Shown greyed out; it can't be chosen and the arrow keys skip it. */
  disabled?: boolean;
};

/** The attributes DropdownMenu hands its trigger, to spread on a Button or IconButton. */
export type MenuTrigger = {
  id: string;
  "aria-haspopup": "menu";
  "aria-expanded": boolean;
  /** The menu's id while it is open. */
  "aria-controls": string | undefined;
};
