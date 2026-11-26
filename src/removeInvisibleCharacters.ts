/** Remove zero-width spaces, word joiners and BOMs; preserve emoji joiners and selectors. */
export function removeInvisibleCharacters(text: string): string {
  return text.replace(/[\u200B\u2060\uFEFF]/g, '');
}
