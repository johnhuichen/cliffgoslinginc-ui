export type ToastType = "info" | "warning" | "error";

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

export interface ToastStoreOptions {
  /** The most toasts shown at once; a push beyond it drops the oldest. Default 10. */
  maxCount?: number;
  /** How long a toast stays before it dismisses itself. Default 60 seconds. */
  autoDismissMs?: number;
}

/** The toasts an app shows. An app creates one and passes it to `ToastStack`. */
export class ToastStore {
  private toasts_state = $state<Toast[]>([]);

  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- the timers aren't rendered
  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  private readonly maxCount: number;

  private readonly autoDismissMs: number;

  constructor({
    maxCount = 10,
    autoDismissMs = 60_000,
  }: ToastStoreOptions = {}) {
    this.maxCount = maxCount;
    this.autoDismissMs = autoDismissMs;
  }

  /** Newest first. */
  get toasts(): Toast[] {
    return this.toasts_state;
  }

  push(type: ToastType, message: string): void {
    const id = crypto.randomUUID();
    const kept = this.toasts_state.slice(0, this.maxCount - 1);
    const dropped = this.toasts_state.slice(this.maxCount - 1);

    this.toasts_state = [{ id, type, message }, ...kept];
    dropped.forEach((toast) => this.clearTimer(toast.id));

    this.timers.set(
      id,
      setTimeout(() => this.dismiss(id), this.autoDismissMs),
    );
  }

  dismiss(id: string): void {
    this.clearTimer(id);
    this.toasts_state = this.toasts_state.filter((toast) => toast.id !== id);
  }

  private clearTimer(id: string): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
  }
}
