/** Transform line records without changing surviving line endings or adding a final newline. */
export function filterLines(
  text: string,
  keep: (line: string) => boolean,
): string {
  const records = text.match(/[^\r\n]*(?:\r\n|\r|\n|$)/g) ?? [];
  return records
    .filter(
      (record) => record !== '' && keep(record.replace(/(?:\r\n|\r|\n)$/, '')),
    )
    .join('');
}
