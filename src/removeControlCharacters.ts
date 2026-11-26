/** Remove C0/C1 controls, preserving TAB, LF and CR used for text layout. */
export function removeControlCharacters(text: string): string {
  return text.replace(
    // eslint-disable-next-line no-control-regex -- Removing these controls is the purpose of this function.
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g,
    '',
  );
}
