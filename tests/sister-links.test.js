import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SISTER_TOOLS } from '../src/lib/store.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', '.vite']);

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

describe('sister-tool GitHub Pages links', () => {
  it('keeps official sister-tool URLs and removes retired preview hosts from source', () => {
    assert.equal(SISTER_TOOLS.length, 5);
    const retiredHost = ['apps', 'grok', 'bot'].join('.');
    const hits = [];
    for (const file of walk(root)) {
      const text = readFileSync(file, 'utf8');
      if (text.includes(retiredHost)) hits.push(file.slice(root.length + 1));
    }
    assert.deepEqual(hits, []);

    const homepage = readFileSync(join(root, 'index.html'), 'utf8');
    for (const tool of SISTER_TOOLS) {
      assert.equal(homepage.includes(tool.href), true, `homepage missing ${tool.name}`);
    }
    assert.equal(homepage.includes('https://jinkimshcn.github.io/kbeauty-local/'), true);
  });
});
