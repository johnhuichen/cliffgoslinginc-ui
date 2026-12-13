import { fireEvent, render } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";

import type { MenuItem } from "./DropdownMenu.types";
import DropdownMenuHarness from "./DropdownMenuHarness.test.svelte";

function makeItems(): MenuItem[] {
  return [
    { label: "Profile", onselect: vi.fn() },
    { label: "Billing", onselect: vi.fn(), disabled: true },
    { label: "Docs", href: "#docs" },
    { label: "Sign out", icon: "fa-right-from-bracket", onselect: vi.fn() },
  ];
}

function renderMenu(
  props: { items?: MenuItem[]; class?: string; testId?: string } = {},
) {
  const items = props.items ?? makeItems();
  const view = render(DropdownMenuHarness, { ...props, items });
  const testId = props.testId ?? "dropdown-menu";
  const toggle = () => view.getByTestId("toggle");
  const menu = () =>
    document.querySelector(`[data-testid="${testId}-menu"]`) as HTMLElement;
  const menuItems = () =>
    Array.from(
      document.querySelectorAll(`[data-testid="${testId}-item"]`),
    ) as HTMLElement[];
  const focusedIndex = () =>
    menuItems().indexOf(document.activeElement as HTMLElement);
  async function openMenu() {
    await fireEvent.click(toggle());
  }
  return { view, items, toggle, menu, menuItems, focusedIndex, openMenu };
}

describe("DropdownMenu", () => {
  it("starts closed", () => {
    const { menu } = renderMenu();
    expect(menu()).toBeNull();
  });

  it("opens from its trigger and focuses the first item", async () => {
    const { menu, menuItems, focusedIndex, openMenu } = renderMenu();
    await openMenu();
    expect(menu()).not.toBeNull();
    expect(menuItems()).toHaveLength(4);
    expect(focusedIndex()).toBe(0);
  });

  it("focuses the first enabled item when the first is disabled", async () => {
    const items: MenuItem[] = [
      { label: "Off", disabled: true },
      { label: "On" },
    ];
    const { focusedIndex, openMenu } = renderMenu({ items });
    await openMenu();
    expect(focusedIndex()).toBe(1);
  });

  it("links its trigger and its menu", async () => {
    const { toggle, menu, openMenu } = renderMenu();
    expect(toggle().getAttribute("aria-haspopup")).toBe("menu");
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(toggle().hasAttribute("aria-controls")).toBe(false);
    await openMenu();
    expect(toggle().getAttribute("aria-expanded")).toBe("true");
    expect(toggle().getAttribute("aria-controls")).toBe(menu().id);
    expect(menu().getAttribute("aria-labelledby")).toBe(toggle().id);
    expect(toggle().id).not.toBe("");
  });

  it("calls a chosen item's onselect, closes and focuses the trigger", async () => {
    const { items, toggle, menu, menuItems, openMenu } = renderMenu();
    await openMenu();
    await fireEvent.click(menuItems()[3]);
    expect(items[3].onselect).toHaveBeenCalledOnce();
    expect(items[0].onselect).not.toHaveBeenCalled();
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(toggle());
  });

  it("closes when a link is chosen", async () => {
    const { menu, menuItems, openMenu } = renderMenu();
    await openMenu();
    expect(menuItems()[2].getAttribute("href")).toBe("#docs");
    await fireEvent.click(menuItems()[2]);
    expect(menu()).toBeNull();
  });

  it("ignores a click on a disabled item", async () => {
    const { items, menu, menuItems, openMenu } = renderMenu();
    await openMenu();
    await fireEvent.click(menuItems()[1]);
    expect(items[1].onselect).not.toHaveBeenCalled();
    expect(menu()).not.toBeNull();
  });

  it.each([
    ["ArrowDown", 0, 2],
    ["ArrowDown", 3, 0],
    ["ArrowUp", 2, 0],
    ["ArrowUp", 0, 3],
    ["Home", 3, 0],
    ["End", 0, 3],
  ])(
    "moves %s from item %i to item %i, skipping disabled ones",
    async (key, from, to) => {
      const { menu, menuItems, focusedIndex, openMenu } = renderMenu();
      await openMenu();
      menuItems()[from].focus();
      await fireEvent.keyDown(menu(), { key });
      expect(focusedIndex()).toBe(to);
    },
  );

  it("ignores other keys", async () => {
    const { menu, focusedIndex, openMenu } = renderMenu();
    await openMenu();
    await fireEvent.keyDown(menu(), { key: "ArrowRight" });
    expect(focusedIndex()).toBe(0);
    expect(menu()).not.toBeNull();
  });

  it("closes on Escape and focuses the trigger", async () => {
    const { toggle, menu, menuItems, openMenu } = renderMenu();
    await openMenu();
    await fireEvent.keyDown(menuItems()[0], { key: "Escape" });
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(toggle());
  });

  it("closes on Tab", async () => {
    const { menu, menuItems, openMenu } = renderMenu();
    await openMenu();
    await fireEvent.keyDown(menuItems()[0], { key: "Tab" });
    expect(menu()).toBeNull();
  });

  it("closes on a pointerdown outside", async () => {
    const { view, menu, openMenu } = renderMenu();
    await openMenu();
    await fireEvent.pointerDown(view.getByTestId("outside"));
    expect(menu()).toBeNull();
  });

  it("leaves focus alone when it closes with focus outside the menu", async () => {
    const { view, menu, openMenu } = renderMenu();
    await openMenu();
    const outside = view.getByTestId("outside");
    outside.focus();
    await fireEvent.pointerDown(outside);
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(outside);
  });

  it("closes when its trigger is clicked again", async () => {
    const { menu, openMenu } = renderMenu();
    await openMenu();
    await openMenu();
    expect(menu()).toBeNull();
  });

  it("appends the caller's classes", () => {
    const { view } = renderMenu({ class: "caller-class" });
    expect(
      view
        .getByTestId("dropdown-menu-trigger")
        .classList.contains("caller-class"),
    ).toBe(true);
  });

  it("uses the given test ID for its parts", async () => {
    const { view, openMenu } = renderMenu({ testId: "account" });
    expect(view.queryByTestId("account-trigger")).not.toBeNull();
    await openMenu();
    expect(
      document.querySelector('[data-testid="account-content"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-testid="account-menu"]'),
    ).not.toBeNull();
    expect(
      document.querySelectorAll('[data-testid="account-item"]'),
    ).toHaveLength(4);
  });
});
