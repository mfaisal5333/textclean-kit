import { filterLines } from './lines.js';

/** Keep the first occurrence of each exact, case-sensitive line in its original order. */
export function removeDuplicateLines(text: string): string {
  const seen = new Set<string>();
  return filterLines(text, (line) => {
    if (seen.has(line)) return false;
    seen.add(line);
    return true;
  });
}
