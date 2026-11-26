import { describe, expect, it } from 'vitest';
import {
  cleanText,
  normalizeWhitespace,
  normalizeLineBreaks,
  removeControlCharacters,
  removeDuplicateLines,
  removeEmptyLines,
  removeInvisibleCharacters,
} from '../src/index.js';

const unicode = 'مرحبا नमस्ते 中文 café e\u0301 👩🏽‍💻 🏳️‍🌈 ❤️';
const functions = {
  cleanText,
  normalizeWhitespace,
  normalizeLineBreaks,
  removeControlCharacters,
  removeDuplicateLines,
  removeEmptyLines,
  removeInvisibleCharacters,
};

describe.each(Object.entries(functions))('%s shared contracts', (_name, fn) => {
  it('handles empty strings', () => expect(fn('')).toBe(''));
  it('preserves multilingual text and emoji sequences', () =>
    expect(fn(unicode)).toBe(unicode));
  it('is idempotent on representative content', () => {
    const input = '  a\t b\r\n\r\na\u200B\u0000\r\na\r\n';
    expect(fn(fn(input))).toBe(fn(input));
  });
});

describe('normalizeLineBreaks', () => {
  it('converts mixed CRLF and CR', () =>
    expect(normalizeLineBreaks('a\r\nb\rc\n')).toBe('a\nb\nc\n'));
  it('preserves Unicode separators', () =>
    expect(normalizeLineBreaks('a\u2028b\u2029c')).toBe('a\u2028b\u2029c'));
});
describe('normalizeWhitespace', () => {
  it('collapses horizontal ASCII whitespace and trims each line', () =>
    expect(normalizeWhitespace(' \ta  b\t \r\n c\v\f d \r e ')).toBe(
      'a b\r\nc d\re',
    ));
  it('preserves nonbreaking and ideographic spaces', () =>
    expect(normalizeWhitespace('\u00a0a\u3000b\u202fc')).toBe(
      '\u00a0a\u3000b\u202fc',
    ));
});
describe('removeInvisibleCharacters', () => {
  it('removes only the documented characters', () =>
    expect(removeInvisibleCharacters('\uFEFFa\u200Bb\u2060c')).toBe('abc'));
  it('preserves joiners, selectors, bidi marks, and soft hyphens', () => {
    const text = '\u200C\u200D\uFE0F\u200E\u200F\u00AD';
    expect(removeInvisibleCharacters(text)).toBe(text);
  });
});
describe('removeControlCharacters', () => {
  it('removes C0/C1 controls while keeping layout characters', () => {
    const controls = Array.from({ length: 160 }, (_, i) =>
      String.fromCharCode(i),
    ).join('');
    const expected = Array.from({ length: 160 }, (_, i) => i)
      .filter((i) => i === 9 || i === 10 || i === 13 || (i >= 32 && i < 127))
      .map((i) => String.fromCharCode(i))
      .join('');
    expect(removeControlCharacters(controls)).toBe(expected);
  });
});
describe('line filtering', () => {
  it.each([
    ['', ''],
    ['\n\r\n\r', ''],
    ['a\n\n b\n', 'a\n b\n'],
    [' \t\r\na\rb', 'a\rb'],
    ['a\r\n\r\nb\r', 'a\r\nb\r'],
    ['\u00a0\n\u3000', '\u00a0\n\u3000'],
  ])('removes empty lines in %j', (input, output) =>
    expect(removeEmptyLines(input)).toBe(output),
  );
  it.each([
    ['a\nb\na\nc', 'a\nb\nc'],
    ['a\r\na\rb\na', 'a\r\nb\n'],
    ['A\na\n a\na ', 'A\na\n a\na '],
    ['a\na', 'a\n'],
    ['\n\n', '\n'],
    ['x', 'x'],
  ])('removes exact duplicate lines in %j', (input, output) =>
    expect(removeDuplicateLines(input)).toBe(output),
  );
  it('handles large input in original order', () =>
    expect(removeDuplicateLines('a\nb\n'.repeat(10000))).toBe('a\nb\n'));
});
describe('cleanText', () => {
  it('defaults to identity', () => {
    const text = '\uFEFF \t a\u0000\r\n\r\na\u200B';
    expect(cleanText(text)).toBe(text);
    expect(cleanText(text, {})).toBe(text);
  });
  it('honors explicitly disabled flags', () =>
    expect(
      cleanText(' a\r\n', {
        normalizeWhitespace: false,
        normalizeLineBreaks: false,
      }),
    ).toBe(' a\r\n'));
  it('composes transformations in documented order', () =>
    expect(
      cleanText('\uFEFF a\u0000 \r\n\t\r\na\u200B\r\nb', {
        normalizeLineBreaks: true,
        removeControlCharacters: true,
        removeInvisibleCharacters: true,
        normalizeWhitespace: true,
        removeEmptyLines: true,
        removeDuplicateLines: true,
      }),
    ).toBe('a\nb'));
  it.each(Object.entries(functions).filter(([name]) => name !== 'cleanText'))(
    'enables %s independently',
    (name, fn) => {
      const text = ' \uFEFFa\u0000\t\r\n\r\na\u200B\r';
      expect(cleanText(text, { [name]: true })).toBe(fn(text));
    },
  );
});
