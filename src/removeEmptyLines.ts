import { filterLines } from './lines.js';

/** Remove lines containing only ASCII spaces or tabs, preserving other whitespace. */
export function removeEmptyLines(text: string): string {
  return filterLines(text, (line) => !/^[ \t]*$/.test(line));
}
