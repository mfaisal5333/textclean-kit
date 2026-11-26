import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { JSDOM } from 'jsdom';
import { describe, expect, it, vi } from 'vitest';
import { cleanText } from '../src/index.ts';
import { mountDemo } from '../demo/ui.js';

function setup(
  clipboard = { writeText: vi.fn().mockResolvedValue(undefined) },
) {
  const dom = new JSDOM(
    readFileSync(new URL('../demo/index.html', import.meta.url), 'utf8'),
  );
  const document = dom.window.document;
  mountDemo(document, cleanText, clipboard);
  const input = document.querySelector('#input');
  const output = document.querySelector('#output');
  const setInput = (text) => {
    input.value = text;
    input.dispatchEvent(new dom.window.Event('input'));
  };
  const toggle = (name) => {
    const element = document.querySelector(`[name="${name}"]`);
    element.checked = !element.checked;
    element.dispatchEvent(new dom.window.Event('change'));
  };
  return { dom, document, input, output, setInput, toggle, clipboard };
}

describe('demo', () => {
  it('starts empty with all six operations off', () => {
    const { document, output } = setup();
    expect(document.querySelectorAll('[role="switch"]')).toHaveLength(6);
    expect(document.querySelectorAll('input:checked')).toHaveLength(0);
    expect(output.value).toBe('');
    expect(document.querySelector('#copy').disabled).toBe(true);
    expect(document.querySelector('#input-count').textContent).toBe(
      '0 characters · 0 lines',
    );
  });
  it('updates immediately and preserves multilingual text and emojis', () => {
    const { setInput, output } = setup();
    const text = '  مرحبا नमस्ते 世界 👩🏽‍💻 🏳️‍🌈 ❤️  \n\n';
    setInput(text);
    expect(output.value).toBe(text);
  });
  it.each([
    ['normalizeLineBreaks', 'one\ntwo'],
    ['removeControlCharacters', 'a\u0000b'],
    ['removeInvisibleCharacters', 'a\u200Bb'],
    ['normalizeWhitespace', ' a\t b '],
    ['removeEmptyLines', 'a\n\nb'],
    ['removeDuplicateLines', 'a\na'],
  ])('uses the real library for %s', (name, text) => {
    const { setInput, toggle, output, document } = setup();
    setInput(text);
    toggle(name);
    expect(output.value).toBe(cleanText(text, { [name]: true }));
    expect(document.querySelector('#enabled-count').textContent).toBe(
      '1 of 6 on',
    );
    toggle(name);
    expect(output.value).toBe(text);
  });
  it('loads the example, composes operations, and clears while retaining choices', () => {
    const { document, output, toggle, input } = setup();
    document.querySelector('#example').click();
    for (const element of document.querySelectorAll('input'))
      toggle(element.name);
    expect(output.value).toBe(
      cleanText(
        input.value,
        Object.fromEntries(
          [...document.querySelectorAll('input')].map((el) => [el.name, true]),
        ),
      ),
    );
    expect(output.value.match(/Hello, world!/g)).toHaveLength(1);
    expect(output.value).toContain('👩🏽‍💻');
    document.querySelector('#clear').click();
    expect(input.value).toBe('');
    expect(output.value).toBe('');
    expect(document.activeElement).toBe(input);
    expect(document.querySelectorAll('input:checked')).toHaveLength(6);
  });
  it('counts code points and trailing empty lines', () => {
    const { setInput, document } = setup();
    setInput('😀\na\n');
    expect(document.querySelector('#input-count').textContent).toBe(
      '4 characters · 3 lines',
    );
    setInput('a');
    expect(document.querySelector('#output-count').textContent).toBe(
      '1 character · 1 line',
    );
  });
  it('copies current output', async () => {
    const { setInput, document, clipboard } = setup();
    setInput('世界 👩🏽‍💻');
    document.querySelector('#copy').click();
    await Promise.resolve();
    expect(clipboard.writeText).toHaveBeenCalledWith('世界 👩🏽‍💻');
    expect(document.querySelector('#status').textContent).toBe(
      'Output copied to clipboard.',
    );
  });
  it('selects output and explains manual copy when clipboard permission is denied', async () => {
    const { setInput, document, output } = setup({
      writeText: vi.fn().mockRejectedValue(new Error('Denied')),
    });
    setInput('text');
    document.querySelector('#copy').click();
    await Promise.resolve();
    expect(document.activeElement).toBe(output);
    expect(output.selectionEnd).toBe(4);
    expect(document.querySelector('#status').textContent).toContain(
      'Ctrl+C or Command+C',
    );
  });
  it('renders untrusted input as text, never HTML', () => {
    const { setInput, document, output } = setup();
    const text = '<img src=x onerror="alert(1)">';
    setInput(text);
    expect(output.value).toBe(text);
    expect(document.querySelector('img')).toBeNull();
  });
});
