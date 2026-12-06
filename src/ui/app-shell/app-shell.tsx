import type { ReactNode } from "react";
import styles from "./app-shell.module.css";
import { ThemeToggle } from "./theme-toggle";

export type NavItem = { href: string; label: string };

/** Sticky top bar (product name, section links, theme switch) around the page content. */
export function AppShell(props: { product: string; nav: NavItem[]; children: ReactNode }) {
  return (
    <>
      <a className={styles.skip} href="#content">
        Skip to content
      </a>
      <header className={styles.bar}>
        <span className={styles.brand}>{props.product}</span>
        <nav aria-label="Sections" className={styles.nav}>
          {props.nav.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </nav>
        <ThemeToggle />
      </header>
      <div id="content">{props.children}</div>
    </>
  );
}
