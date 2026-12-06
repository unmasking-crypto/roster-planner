import type { ReactNode } from "react";
import styles from "./badge.module.css";

export type BadgeTone = "danger" | "success" | "neutral";

/** Status label. Tone adds colour, but the text always carries the meaning. */
export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}
