import type { ReactNode } from "react";
import styles from "./stat-tile.module.css";

export type StatTone = "neutral" | "success" | "danger" | "primary";

/** KPI tile: one labelled figure. Tone is a side accent only; the label carries the meaning. */
export function StatTile(props: { label: string; value: ReactNode; hint?: ReactNode; tone?: StatTone }) {
  return (
    <div className={`${styles.tile} ${styles[props.tone ?? "neutral"]}`}>
      <dt className={styles.label}>{props.label}</dt>
      <dd className={styles.value}>{props.value}</dd>
      {props.hint && <dd className={styles.hint}>{props.hint}</dd>}
    </div>
  );
}
