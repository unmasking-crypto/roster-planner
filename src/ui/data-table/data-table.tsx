import type { ReactNode } from "react";
import styles from "./data-table.module.css";

export type Column<Row> = {
  header: string;
  cell: (row: Row) => ReactNode;
  /** Tabular figures and no wrapping, for times and counts. */
  numeric?: boolean;
};

/** Accessible table driven by column definitions. Shows `empty` instead of an empty grid. */
export function DataTable<Row>(props: {
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /** Optional DOM id per row, so other views can link to it. */
  rowId?: (row: Row) => string;
  empty: ReactNode;
}) {
  if (props.rows.length === 0) return <p className={styles.empty}>{props.empty}</p>;
  return (
    <div className={styles.scroll} role="region" aria-label={props.caption} tabIndex={0}>
      <table className={styles.table}>
        <caption className={styles.caption}>{props.caption}</caption>
        <thead>
          <tr>
            {props.columns.map((c) => (
              <th key={c.header} scope="col">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.rows.map((row) => (
            <tr key={props.rowKey(row)} id={props.rowId?.(row)}>
              {props.columns.map((c) => (
                <td key={c.header} className={c.numeric ? styles.numeric : undefined}>
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
