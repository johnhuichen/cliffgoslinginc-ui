import { render } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";

import Spinner from "./Spinner.svelte";

describe("Spinner", () => {
  it("announces itself as a status", () => {
    const view = render(Spinner);
    expect(view.getByTestId("spinner").getAttribute("role")).toBe("status");
  });

  it("renders bare without a class", () => {
    const view = render(Spinner);
    expect(view.getByTestId("spinner").parentElement).toBe(view.container);
  });

  it("wraps itself in an element with the given class", () => {
    const view = render(Spinner, { class: "py-8" });
    const wrapper = view.getByTestId("spinner").parentElement;
    expect(wrapper?.classList.contains("py-8")).toBe(true);
  });

  it("uses the given test ID", () => {
    const view = render(Spinner, { testId: "page-loading" });
    expect(view.queryByTestId("page-loading")).not.toBeNull();
  });
});
