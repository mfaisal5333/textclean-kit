# TextClean Kit

Small, modular TypeScript utilities for predictable text cleaning in Node.js and
modern browsers. Zero runtime dependencies. ESM and CommonJS builds include type
declarations and source maps; unused exports can be tree-shaken.

**Version:** 1.0.0. Distributed through [GitHub Releases](https://github.com/mfaisal5333/textclean-kit/releases/tag/v1.0.0); not published to the npm registry.

## Live demo

[Try the interactive playground](https://mfaisal5333.github.io/textclean-kit/) — toggle all six operations, compare input and output, and copy the result. Text is processed locally in your browser.

## Installation

```sh
npm install https://github.com/mfaisal5333/textclean-kit/releases/download/v1.0.0/textclean-kit-1.0.0.tgz
```

This installs the prebuilt package, including ESM, CommonJS, and TypeScript
declarations. No npm account or authentication is required. Imports use
`textclean-kit` as shown below.

To build and install from a checkout:

```sh
npm ci
npm run check
npm pack
# In your application:
npm install /path/to/textclean-kit/textclean-kit-1.0.0.tgz
```

## Usage

```ts
import { cleanText, normalizeWhitespace } from 'textclean-kit';

normalizeWhitespace('  Hello\t world!  '); // 'Hello world!'

cleanText(' Hello \r\n\r\nHello\r\n世界 👩🏽‍💻', {
  normalizeLineBreaks: true,
  normalizeWhitespace: true,
  removeEmptyLines: true,
  removeDuplicateLines: true,
}); // 'Hello\n世界 👩🏽‍💻'

cleanText('  unchanged\r\n'); // '  unchanged\r\n'
```

```js
const { removeEmptyLines } = require('textclean-kit');
removeEmptyLines('one\n\ntwo'); // 'one\ntwo'
```

For browsers, import through an ESM-aware bundler, or serve the built ESM file
`dist/index.js` and import it directly. No Node.js APIs or polyfills are required.
The output targets ES2020. Development and supported Node.js usage require Node.js
22 or newer.

## API

All functions accept a string and return a string. Inputs are immutable; no
coercion is performed. Pass strings as required by the TypeScript signature.

| Function                          | Behavior                                                                                                                                              |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cleanText(text, options?)`       | Compose explicitly enabled operations; default is identity.                                                                                           |
| `normalizeLineBreaks(text)`       | Replace CRLF and lone CR with LF. Keep Unicode line/paragraph separators.                                                                             |
| `normalizeWhitespace(text)`       | Collapse ASCII space, TAB, vertical tab and form feed to one space; trim ASCII spaces from each line. Preserve line endings and non-ASCII whitespace. |
| `removeControlCharacters(text)`   | Remove C0 (U+0000–001F) and C1 (U+007F–009F) controls except TAB, LF and CR.                                                                          |
| `removeInvisibleCharacters(text)` | Remove U+200B zero-width space, U+2060 word joiner and U+FEFF BOM/zero-width no-break space wherever they occur.                                      |
| `removeEmptyLines(text)`          | Remove lines containing only ASCII spaces/tabs, including zero-length lines.                                                                          |
| `removeDuplicateLines(text)`      | Keep the first occurrence of each exact, case-sensitive line, preserving order. No trimming or Unicode normalization.                                 |

### Options and ordering

`CleanTextOptions` is exported as a type. Every field is an optional boolean,
defaulting to `false`. Enabled operations execute in this fixed order:

1. `normalizeLineBreaks`
2. `removeControlCharacters`
3. `removeInvisibleCharacters`
4. `normalizeWhitespace`
5. `removeEmptyLines`
6. `removeDuplicateLines`

For example, enabling whitespace normalization before deduplication makes
`' a '` and `'a'` equivalent. Call individual functions in a different sequence
if your application needs different behavior.

### Preservation and line semantics

Characters outside the documented sets remain unchanged, including multilingual
letters, combining marks, emoji modifiers, zero-width joiners/non-joiners, and
variation selectors. Unicode normalization, transliteration, case folding, bidi
mark removal, and HTML sanitization are outside this package's scope.

Whitespace, invisible characters, and duplicate lines can carry meaning. Choose
operations explicitly for your content: zero-width spaces can mark word
boundaries, word joiners affect wrapping, and whitespace can be significant in
code or poetry. These helpers are not a security sanitizer.

Line helpers recognize LF, CRLF and CR. Each retained line keeps its original
terminator. A final newline terminates the last line; it does not create an extra
empty record. Removing a final duplicate can therefore leave the preceding
newline intact: `removeDuplicateLines('a\na')` returns `'a\n'`.

Each pass scans the input; deduplication additionally stores unique line contents
in a `Set`. No global mutable state or runtime dependencies are used.

## Development

```sh
npm ci
npm test
npm run lint
npm run typecheck
npm run format:check
npm run build
# All validation together:
npm run check
```

`npm run test:watch` runs Vitest interactively. `npm run format` applies Prettier.
Build artifacts are generated under `dist/`. CI validates Node.js 22 and 24 and
checks the npm package contents. There is no automatic package publishing workflow. The demo deploys to GitHub Pages on pushes to `main`.

Build the demo with `npm run build:demo`, then serve `.site/` using any static HTTP server. It imports the production ESM build of this library; no backend or runtime dependencies are required.

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).
Licensed under [MIT](LICENSE).
