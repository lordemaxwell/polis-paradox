import { readFile, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const index = await readFile(new URL('index.html', dist), 'utf8');
const script = index.match(/<script\b[^>]*\bsrc="(\.\/assets\/[^"]+\.js)"[^>]*><\/script>/);
const style = index.match(/<link\b[^>]*\bhref="(\.\/assets\/[^"]+\.css)"[^>]*>/);
const favicon = index.match(/<link\b[^>]*\brel="icon"[^>]*\bhref="(\.\/assets\/[^"]+\.(png|svg))"[^>]*>/);

if (!script || !style || !favicon || index.includes('rel="modulepreload"')) {
  throw new Error('Expected one bundled JavaScript entry, one stylesheet, and one PNG or SVG favicon for the offline demo.');
}

const [js, css, faviconBytes] = await Promise.all([
  readFile(new URL(script[1], dist), 'utf8'),
  readFile(new URL(style[1], dist), 'utf8'),
  readFile(new URL(favicon[1], dist)),
]);
const faviconType = favicon[2] === 'png' ? 'image/png' : 'image/svg+xml';
const faviconUrl = 'data:' + faviconType + ';base64,' + faviconBytes.toString('base64');
const demo = index
  .replace(favicon[0], () => favicon[0].replace(favicon[1], faviconUrl))
  .replace(script[0], () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`)
  .replace(style[0], () => `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`);

await Promise.all([
  writeFile(new URL('政策悖论合集.html', dist), demo),
  writeFile(new URL('完美切分.html', dist), demo),
]);
