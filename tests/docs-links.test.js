import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, resolve, relative, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));

async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(entry => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.isFile() && entry.name.endsWith('.md') ? [path] : [];
  }));
  return nested.flat();
}

test('Maintained documentation has valid relative repository links', async () => {
  const files = [
    ...['README.md', 'CONTRIBUTING.md', 'DISCLAIMER.md', 'SECURITY.md'].map(name => resolve(root, name)),
    ...await markdownFiles(resolve(root, 'docs')),
  ];
  const failures = [];
  for (const file of files) {
    const content = (await readFile(file, 'utf8')).replace(/^[ \t]*`{3,}.*\r?\n[\s\S]*?^[ \t]*`{3,}[ \t]*$/gm, '');
    for (const [, target] of content.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(target)) continue;
      const pathname = decodeURIComponent(target.split('#')[0]);
      const path = resolve(dirname(file), pathname);
      const rel = relative(root, path);
      if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) {
        failures.push(relative(root, file) + ': link outside repository: ' + target);
        continue;
      }
      try { await stat(path); } catch { failures.push(relative(root, file) + ': missing ' + target); }
    }
  }
  assert.deepEqual(failures, []);
});
