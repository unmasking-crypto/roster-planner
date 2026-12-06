import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Card } from "./card/card";
import { DataTable } from "./data-table/data-table";
import { PageHeader } from "./page-header/page-header";
import { StatTile } from "./stat-tile/stat-tile";

describe("ui primitives", () => {
  it("PageHeader renders a single h1 with optional parts", () => {
    const html = renderToStaticMarkup(<PageHeader eyebrow="Week" title="Roster" subtitle="Sub" />);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("Roster");
    expect(html).toContain("Sub");
    expect(renderToStaticMarkup(<PageHeader title="Only" />)).not.toContain("<p");
  });

  it("Card labels its region with its title", () => {
    const html = renderToStaticMarkup(<Card title="Unfilled">x</Card>);
    const id = html.match(/aria-labelledby="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`id="${id}"`);
  });

  it("StatTile shows label, value and hint as a description pair", () => {
    const html = renderToStaticMarkup(
      <dl>
        <StatTile label="Filled" value={17} hint="of 28" tone="success" />
      </dl>,
    );
    expect(html).toMatch(/<dt[^>]*>Filled<\/dt><dd[^>]*>17<\/dd><dd[^>]*>of 28<\/dd>/);
  });

  const columns = [
    { header: "Name", cell: (r: { id: string }) => r.id },
    { header: "Count", cell: () => 3, numeric: true },
  ];

  it("DataTable renders headers, one row per item and a caption", () => {
    const html = renderToStaticMarkup(
      <DataTable caption="People" columns={columns} rows={[{ id: "a" }, { id: "b" }]} rowKey={(r) => r.id} empty="none" />,
    );
    expect(html.match(/<th scope="col"/g)).toHaveLength(2);
    expect(html.match(/<tr>/g)).toHaveLength(3);
    expect(html).toContain("<caption");
  });

  it("DataTable shows the empty state instead of an empty grid", () => {
    const html = renderToStaticMarkup(
      <DataTable caption="People" columns={columns} rows={[]} rowKey={(r) => r.id} empty="Every shift is filled." />,
    );
    expect(html).not.toContain("<table");
    expect(html).toContain("Every shift is filled.");
  });
});
