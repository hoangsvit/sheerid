import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
const frontend = new URL('../frontend/', import.meta.url);
const read = path => readFile(new URL(path, frontend), 'utf8');
test('React workbench uses the official free Gelatin registry and preserves key UI hooks', async () => {
  const config = JSON.parse(await read('components.json'));
  assert.deepEqual(config.registries, {'@gelatin-ui':'https://gelatinui.com/r/{name}.json'});
  const source = await read('src/Workbench.tsx');
  const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['task-form','form-fields','start','fill-saved','connection','job-state','jobs','queue-summary','selected-job','job-summary','verification-state','provider-codes','check-status','cancel','resume','delete','logs','log-count','attempt-history','attempt-history-trigger','attempts','form-error']) assert.ok(ids.includes(id), id);
  for (const item of ['button','input','card','badge','alert','label','accordion','scroll-area','separator','empty']) assert.ok(source.includes('@/components/ui/'+item));
  assert.deepEqual([...source.matchAll(/<Input\b[^>]*\bname="([^"]+)"/g)].map(x=>x[1]),['url','firstName','lastName','birthDate','proxy']);
  assert.match(source,/Authorized use only/);
});
test('Production build keeps same-origin assets and Gelatin theme', async () => {
  const html = await read('dist/index.html');
  const css = await read('src/style.css');
  assert.match(html,/src="\/app\.js"/);
  assert.match(html,/href="\/style\.css"/);
  assert.ok((await read('dist/app.js')).length>0);
  assert.match(css,/\[hidden\]\s*\{\s*display:\s*none\s*!important/);
  assert.match(css,/\.dark\s*\{/);
  assert.match(css,/prefers-reduced-motion:\s*reduce/);
  assert.match(css,/--primary:\s*oklch\(0\.17/);
  assert.doesNotMatch(html,/(?:src|href)="https?:/);
});
