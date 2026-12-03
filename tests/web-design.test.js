import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const assets = new URL('../src/web/public/', import.meta.url);

test('Redesigned workspace preserves the existing frontend DOM contract', async () => {
  const html = await readFile(new URL('index.html', assets), 'utf8');
  const js = await readFile(new URL('app.js', assets), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'DOM IDs must be unique');
  for (const [, id] of js.matchAll(/\$\('#([\w-]+)/g)) {
    assert.ok(ids.includes(id), 'Missing DOM element: ' + id);
  }
  assert.deepEqual([...html.matchAll(/<input\b[^>]*\bname="([^"]+)"/g)].map(match => match[1]),
    ['url', 'firstName', 'lastName', 'birthDate', 'proxy']);
  assert.match(html, /<script src="\/app\.js" defer>/);
  assert.match(html, /<link rel="stylesheet" href="\/style\.css">/);
  assert.match(html, /Authorized use only/);
});

test('Local design system supports hidden controls, system dark mode and keyboard focus', async () => {
  const css = await readFile(new URL('style.css', assets), 'utf8');
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important/);
  assert.match(css, /prefers-color-scheme:\s*dark/);
  assert.match(css, /prefers-reduced-motion:\s*no-preference/);
  assert.match(css, /:focus-visible/);
  assert.doesNotMatch(css, /@import\b|url\(\s*['"]?https?:/i);
});
