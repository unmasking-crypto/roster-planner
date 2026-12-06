type Level = "info" | "warn" | "error";
// Only primitives: an Error object (with its stack, SQL or paths) cannot be passed by type.
type Fields = Record<string, string | number | boolean>;

/** One JSON object per line on stdout/stderr. */
export function log(level: Level, event: string, fields: Fields = {}): void {
  const line = JSON.stringify({ time: new Date().toISOString(), level, event, ...fields });
  if (level === "info") console.log(line);
  else console.error(line);
}
