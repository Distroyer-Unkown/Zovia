export type ClassInput = string | false | null | undefined;

/** Tiny classname joiner — no external dependency. */
export function cn(...parts: ClassInput[]): string {
  return parts.filter(Boolean).join(" ");
}
