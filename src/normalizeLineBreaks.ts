/** Convert CRLF and lone CR line endings to LF without altering Unicode separators. */
export function normalizeLineBreaks(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}
