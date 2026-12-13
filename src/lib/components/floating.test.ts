import { describe, expect, it } from "vitest";

import { floatingStyle } from "./floating";

// Popover's and Tooltip's tests cover the portal, `beside` and following the anchor.

function rect(left: number, top: number): DOMRect {
  return {
    left,
    top,
    right: left + 20,
    bottom: top + 20,
    width: 20,
    height: 20,
    x: left,
    y: top,
    toJSON: () => ({}),
  };
}

function styleOf(css: string) {
  const element = document.createElement("div");
  element.style.cssText = css;
  return element.style;
}

describe("floatingStyle", () => {
  it("places content below an anchor, from its left edge in the left half", () => {
    const style = styleOf(floatingStyle(rect(100, 200), 24, "below"));
    expect(style.position).toBe("fixed");
    expect(style.top).toBe("225px");
    expect(style.left).toBe("100px");
    expect(style.right).toBe("");
    expect(style.bottom).toBe("");
  });

  it("places content above an anchor, from its right edge in the right half", () => {
    const left = window.innerWidth - 100;
    const style = styleOf(floatingStyle(rect(left, 200), 24, "above"));
    expect(style.bottom).toBe(`${window.innerHeight - 200 + 5}px`);
    expect(style.right).toBe("80px");
    expect(style.left).toBe("");
    expect(style.top).toBe("");
  });

  it("places content below an anchor too near the top for it to fit above", () => {
    const style = styleOf(floatingStyle(rect(100, 12), 24, "above"));
    expect(style.top).toBe("37px");
    expect(style.bottom).toBe("");
  });

  it("places content above an anchor too near the bottom for it to fit below", () => {
    const top = window.innerHeight - 32;
    const style = styleOf(floatingStyle(rect(100, top), 24, "below"));
    expect(style.bottom).toBe("37px");
    expect(style.top).toBe("");
  });

  it("keeps the asked side when the content fits neither but it has more room", () => {
    const top = window.innerHeight - 100;
    const style = styleOf(
      floatingStyle(rect(100, top), window.innerHeight, "above"),
    );
    expect(style.bottom).toBe("105px");
    expect(style.top).toBe("");
  });
});
