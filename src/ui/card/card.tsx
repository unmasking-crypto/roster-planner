import { useId, type ReactNode } from "react";
import styles from "./card.module.css";

/** A titled section. The title labels the region for assistive tech. */
export function Card(props: { id?: string; title: string; description?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section id={props.id} className={styles.card} aria-labelledby={id}>
      <div className={styles.head}>
        <div>
          <h2 id={id} className={styles.title}>
            {props.title}
          </h2>
          {props.description && <p className={styles.description}>{props.description}</p>}
        </div>
        {props.actions}
      </div>
      {props.children}
    </section>
  );
}
