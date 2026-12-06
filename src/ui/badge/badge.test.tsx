import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders its text so meaning never depends on colour", () => {
    expect(renderToStaticMarkup(<Badge tone="danger">Unfilled</Badge>)).toContain("Unfilled");
  });
});
