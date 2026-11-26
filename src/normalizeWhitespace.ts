/** Collapse ASCII horizontal whitespace and trim it from each line; preserve line endings. */
export function normalizeWhitespace(text: string): string {
  return text.replace(/[ \t\v\f]+/g, ' ').replace(/^ +| +$/gm, '');
}
