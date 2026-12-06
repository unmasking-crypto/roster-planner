export { Badge, type BadgeTone } from "./badge/badge";
export { formatWeekMinute } from "./format-minute";
import themeStyles from "./theme.module.css";

/** Class that applies the design tokens; put it on <body>. */
export const theme = themeStyles.theme;
