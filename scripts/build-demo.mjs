import { copyFile, mkdir } from 'node:fs/promises';

await mkdir('.site', { recursive: true });
for (const file of ['index.html', 'styles.css', 'main.js', 'ui.js']) {
  await copyFile(`demo/${file}`, `.site/${file}`);
}
await copyFile('dist/index.js', '.site/textclean-kit.js');
globalThis.console.log(
  'Built static demo in .site/ using the production library.',
);
