import styles from "./meter.module.css";

export type MeterTone = "success" | "danger" | "neutral";

/** Accessible horizontal bar for a value out of a maximum; the text value is always shown next to it. */
export function Meter(props: { label: string; value: number; max: number; valueText: string; tone?: MeterTone }) {
  const pct = props.max > 0 ? Math.min(100, Math.round((props.value / props.max) * 100)) : 0;
  return (
    <div className={styles.meter}>
      <div
        className={styles.track}
        role="meter"
        aria-label={props.label}
        aria-valuemin={0}
        aria-valuemax={props.max}
        aria-valuenow={props.value}
        aria-valuetext={props.valueText}
      >
        <div className={`${styles.fill} ${styles[props.tone ?? "neutral"]}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={styles.text}>{props.valueText}</span>
    </div>
  );
}
