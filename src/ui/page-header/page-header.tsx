import type { ReactNode } from "react";
import styles from "./page-header.module.css";

export function PageHeader(props: { eyebrow?: string; title: string; subtitle?: ReactNode; meta?: ReactNode }) {
  return (
    <header className={styles.header}>
      <div>
        {props.eyebrow && <p className={styles.eyebrow}>{props.eyebrow}</p>}
        <h1 className={styles.title}>{props.title}</h1>
        {props.subtitle && <p className={styles.subtitle}>{props.subtitle}</p>}
      </div>
      {props.meta && <div className={styles.meta}>{props.meta}</div>}
    </header>
  );
}
