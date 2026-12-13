import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ToastStore } from "./toastStore.svelte";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function pushMany(store: ToastStore, count: number) {
  for (let i = 0; i < count; i++) store.push("info", `msg${i}`);
}

describe("ToastStore.push", () => {
  it("stores the toast's type and message", () => {
    const store = new ToastStore();
    store.push("warning", "hello");
    expect(store.toasts).toEqual([
      { id: expect.any(String), type: "warning", message: "hello" },
    ]);
  });

  it("assigns a unique id to each toast", () => {
    const store = new ToastStore();
    store.push("info", "first");
    store.push("info", "second");
    const [newest, oldest] = store.toasts;
    expect(newest.id).not.toBe(oldest.id);
  });

  it("puts the newest toast first", () => {
    const store = new ToastStore();
    store.push("info", "first");
    store.push("error", "second");
    expect(store.toasts.map((toast) => toast.message)).toEqual([
      "second",
      "first",
    ]);
  });

  it("keeps at most 10 toasts by default, dropping the oldest", () => {
    const store = new ToastStore();
    pushMany(store, 11);
    const messages = store.toasts.map((toast) => toast.message);
    expect(messages).toHaveLength(10);
    expect(messages[0]).toBe("msg10");
    expect(messages).not.toContain("msg0");
  });

  it("keeps at most maxCount toasts when given", () => {
    const store = new ToastStore({ maxCount: 2 });
    pushMany(store, 3);
    expect(store.toasts.map((toast) => toast.message)).toEqual([
      "msg2",
      "msg1",
    ]);
  });

  it("clears the dropped toast's auto-dismiss timer", () => {
    const store = new ToastStore({ maxCount: 2 });
    pushMany(store, 3);
    expect(vi.getTimerCount()).toBe(2);
  });
});

describe("ToastStore auto-dismiss", () => {
  it("dismisses a toast after 60 seconds by default", async () => {
    const store = new ToastStore();
    store.push("info", "timed");
    await vi.advanceTimersByTimeAsync(59_999);
    expect(store.toasts).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(store.toasts).toHaveLength(0);
  });

  it("dismisses a toast after autoDismissMs when given", async () => {
    const store = new ToastStore({ autoDismissMs: 5_000 });
    store.push("info", "timed");
    await vi.advanceTimersByTimeAsync(4_999);
    expect(store.toasts).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(store.toasts).toHaveLength(0);
  });

  it("dismisses each toast on its own timer", async () => {
    const store = new ToastStore({ autoDismissMs: 5_000 });
    store.push("info", "first");
    await vi.advanceTimersByTimeAsync(2_000);
    store.push("info", "second");
    await vi.advanceTimersByTimeAsync(3_000);
    expect(store.toasts.map((toast) => toast.message)).toEqual(["second"]);
  });
});

describe("ToastStore.dismiss", () => {
  it("removes only the toast with the given id", () => {
    const store = new ToastStore();
    store.push("info", "one");
    store.push("info", "two");
    store.dismiss(store.toasts[1].id);
    expect(store.toasts.map((toast) => toast.message)).toEqual(["two"]);
  });

  it("does nothing when the id is not found", () => {
    const store = new ToastStore();
    store.push("info", "one");
    store.dismiss("nonexistent-id");
    expect(store.toasts).toHaveLength(1);
  });

  it("clears the toast's auto-dismiss timer", () => {
    const store = new ToastStore();
    store.push("info", "one");
    store.dismiss(store.toasts[0].id);
    expect(vi.getTimerCount()).toBe(0);
  });
});
