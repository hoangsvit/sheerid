import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const frontend = new URL('../frontend/', import.meta.url);
const read = path => readFile(new URL(path, frontend), 'utf8');

test('React workspace retains the existing DOM controller contract', async () => {
  const source = await read('src/Workbench.tsx');
  const js = await read('src/controller.js');
  const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of js.matchAll(/\$\('#([\w-]+)/g)) assert.ok(ids.includes(id), 'Missing DOM element: ' + id);
  assert.deepEqual([...source.matchAll(/<Input\b[^>]*\bname="([^"]+)"/g)].map(match => match[1]),
    ['url', 'firstName', 'lastName', 'birthDate', 'proxy']);
  assert.match(source, /Authorized use only/);
  assert.match(source, /<Button/);
  assert.match(source, /<Card/);
});

test('Production build keeps the local asset contract and accessibility styles', async () => {
  const html = await read('dist/index.html');
  const css = await read('src/style.css');
  assert.match(html, /src="\/app\.js"/);
  assert.match(html, /href="\/style\.css"/);
  assert.ok((await read('dist/app.js')).length > 0);
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important/);
  assert.match(css, /prefers-color-scheme:\s*dark/);
  assert.match(css, /:focus-visible/);
  assert.doesNotMatch(html, /(?:src|href)="https?:/);
});
