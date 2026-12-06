"use client";

import { useEffect } from "react";
import styles from "./app-shell.module.css";

export type ThemeName = "light" | "dark";
const KEY = "theme";

/** The other theme. `current` is an explicit choice if one was made, else the OS preference. */
export function nextTheme(current: string | undefined, prefersLight: boolean): ThemeName {
  const effective = current === "light" || current === "dark" ? current : prefersLight ? "light" : "dark";
  return effective === "light" ? "dark" : "light";
}

/** Switches light/dark by setting data-theme on <body>; remembers the choice locally. No choice = follow the OS. */
export function ThemeToggle() {
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") document.body.dataset.theme = saved;
  }, []);

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={() => {
        const theme = nextTheme(document.body.dataset.theme, matchMedia("(prefers-color-scheme: light)").matches);
        document.body.dataset.theme = theme;
        localStorage.setItem(KEY, theme);
      }}
    >
      Switch theme
    </button>
  );
}
