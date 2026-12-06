import type { ReactNode } from "react";
import styles from "./week-grid.module.css";

export type WeekGridColumn = { key: string; heading: string; children: ReactNode };

/** Seven-ish columns of stacked items; collapses to fewer columns on narrow screens. */
export function WeekGrid({ columns, label }: { columns: WeekGridColumn[]; label: string }) {
  return (
    <div className={styles.grid} role="list" aria-label={label}>
      {columns.map((c) => (
        <div key={c.key} className={styles.column} role="listitem">
          <h3 className={styles.heading}>{c.heading}</h3>
          <div className={styles.items}>{c.children}</div>
        </div>
      ))}
    </div>
  );
}

export type ShiftBlockTone = "success" | "danger";

/** One shift. Tone adds colour; the status word in `title`/`detail` carries the meaning. With `href` it links. */
export function ShiftBlock(props: { tone: ShiftBlockTone; time: string; title: string; detail: string; href?: string }) {
  const body = (
    <>
      <span className={styles.time}>{props.time}</span>
      <span className={styles.title}>{props.title}</span>
      <span className={styles.detail}>{props.detail}</span>
    </>
  );
  const className = `${styles.block} ${styles[props.tone]}`;
  return props.href ? (
    <a className={className} href={props.href}>
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
  );
}
