/** Mount the playground using the real library's cleanText function. */
export function mountDemo(document, cleanText, clipboard) {
  const input = document.querySelector('#input');
  const output = document.querySelector('#output');
  const toggles = [...document.querySelectorAll('input[type="checkbox"]')];
  const status = document.querySelector('#status');
  const copy = document.querySelector('#copy');
  let revision = 0;

  function counts(text) {
    const characters = Array.from(text).length;
    const lines = text === '' ? 0 : text.split(/\r\n|\r|\n/).length;
    return `${characters.toLocaleString()} character${characters === 1 ? '' : 's'} · ${lines.toLocaleString()} line${lines === 1 ? '' : 's'}`;
  }

  function update() {
    revision++;
    const options = Object.fromEntries(
      toggles.map((toggle) => [toggle.name, toggle.checked]),
    );
    output.value = cleanText(input.value, options);
    document.querySelector('#input-count').textContent = counts(input.value);
    document.querySelector('#output-count').textContent = counts(output.value);
    const enabled = toggles.filter((toggle) => toggle.checked).length;
    document.querySelector('#enabled-count').textContent = `${enabled} of 6 on`;
    status.textContent = !input.value
      ? 'Ready when you are.'
      : output.value === input.value
        ? 'Text unchanged. Choose an operation to clean it.'
        : 'Cleaned locally. Updated instantly.';
    copy.disabled = output.value.length === 0;
  }

  input.addEventListener('input', update);
  toggles.forEach((toggle) => toggle.addEventListener('change', update));
  document.querySelector('#example').addEventListener('click', () => {
    input.value =
      '  Hello,   world!  \n\nHello, world!\n\u200BMultilingual: مرحبا · नमस्ते · 世界\nEmoji stay together: 👩🏽‍💻 🏳️‍🌈 ❤️\nHidden control: before\u0000after\n  A little\t extra space.  ';
    update();
  });
  document.querySelector('#clear').addEventListener('click', () => {
    input.value = '';
    update();
    input.focus();
  });
  copy.addEventListener('click', async () => {
    const currentRevision = revision;
    try {
      if (!clipboard?.writeText) throw new Error('Clipboard unavailable');
      await clipboard.writeText(output.value);
      if (currentRevision === revision)
        status.textContent = 'Output copied to clipboard.';
    } catch {
      if (currentRevision !== revision) return;
      output.focus();
      output.select();
      status.textContent =
        'Copy unavailable. Output selected; press Ctrl+C or Command+C.';
    }
  });
  update();
}
