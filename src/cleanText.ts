import { normalizeLineBreaks } from './normalizeLineBreaks.js';
import { normalizeWhitespace } from './normalizeWhitespace.js';
import { removeControlCharacters } from './removeControlCharacters.js';
import { removeInvisibleCharacters } from './removeInvisibleCharacters.js';
import { removeEmptyLines } from './removeEmptyLines.js';
import { removeDuplicateLines } from './removeDuplicateLines.js';

/** Every transformation is opt-in; omitted flags default to false. */
export interface CleanTextOptions {
  normalizeLineBreaks?: boolean;
  removeControlCharacters?: boolean;
  removeInvisibleCharacters?: boolean;
  normalizeWhitespace?: boolean;
  removeEmptyLines?: boolean;
  removeDuplicateLines?: boolean;
}

/** Apply enabled operations in the documented order. With no options, return text unchanged. */
export function cleanText(
  text: string,
  options: CleanTextOptions = {},
): string {
  let result = text;
  if (options.normalizeLineBreaks) result = normalizeLineBreaks(result);
  if (options.removeControlCharacters) result = removeControlCharacters(result);
  if (options.removeInvisibleCharacters)
    result = removeInvisibleCharacters(result);
  if (options.normalizeWhitespace) result = normalizeWhitespace(result);
  if (options.removeEmptyLines) result = removeEmptyLines(result);
  if (options.removeDuplicateLines) result = removeDuplicateLines(result);
  return result;
}
