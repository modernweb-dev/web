import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import { describe, it } from 'node:test';
import path from 'path';

import { parseTsconfigPaths, resolveTsconfigPathImport } from '../dist/tsconfigPaths.js';

describe('tsconfigPaths', () => {
  it('parses JSONC comments, trailing commas, and baseUrl', async () => {
    const fixtureDir = path.join(import.meta.dirname, 'fixture');
    const tsconfigPath = path.join(fixtureDir, 'tsconfig.json');
    const raw = `{
      // line comment with http://example.com
      "compilerOptions": {
        /* block comment */
        "baseUrl": "./a",
        "paths": {
          "@sub/*": ["./*"],
        },
      },
    }`;

    const parsed = parseTsconfigPaths(tsconfigPath, raw);
    assert.ok(parsed);
    assert.strictEqual(parsed.baseDir, path.join(fixtureDir, 'a'));

    const resolved = await resolveTsconfigPathImport('@sub/b/z.js?raw=1', fixtureDir, parsed, [
      '.ts',
    ]);
    assert.strictEqual(resolved, './a/b/z.ts?raw=1');
  });

  it('preserves string literals containing comment-like sequences', () => {
    const parsed = parseTsconfigPaths(
      '/project/tsconfig.json',
      JSON.stringify({
        compilerOptions: {
          paths: {
            'https://example.com/*': ['./vendor/*'],
          },
        },
      }),
    );
    assert.ok(parsed);
    assert.strictEqual(parsed.entries[0].pattern, 'https://example.com/*');
  });

  it('ignores relative and root-relative specifiers even with catch-all wildcard paths', async () => {
    const fixtureDir = path.join(import.meta.dirname, 'fixture');
    const parsed = parseTsconfigPaths(
      path.join(fixtureDir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          paths: {
            '*': ['./*'],
          },
        },
      }),
    );
    assert.ok(parsed);

    assert.strictEqual(
      await resolveTsconfigPathImport('./x.js', path.join(fixtureDir, 'a', 'b'), parsed, ['.ts']),
      undefined,
    );
    assert.strictEqual(
      await resolveTsconfigPathImport('../y.js', path.join(fixtureDir, 'a', 'b'), parsed, ['.ts']),
      undefined,
    );
    assert.strictEqual(
      await resolveTsconfigPathImport('/x.js', fixtureDir, parsed, ['.ts']),
      undefined,
    );
    assert.strictEqual(
      await resolveTsconfigPathImport('x.js', path.join(fixtureDir, 'a', 'b'), parsed, ['.ts']),
      '../../x.ts',
    );
  });

  it('preserves literal $ sequences in wildcard matches and prefixes dotfiles with ./', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'esbuild-tsconfig-paths-'));
    try {
      await fs.writeFile(path.join(tmpDir, '$&route.ts'), 'export const a = 1;\n');
      await fs.writeFile(path.join(tmpDir, '.hidden.ts'), 'export const b = 2;\n');
      const parsed = parseTsconfigPaths(
        path.join(tmpDir, 'tsconfig.json'),
        JSON.stringify({
          compilerOptions: {
            paths: {
              '@routes/*': ['./*'],
            },
          },
        }),
      );
      assert.ok(parsed);

      assert.strictEqual(
        await resolveTsconfigPathImport('@routes/$&route', tmpDir, parsed, ['.ts']),
        './$&route.ts',
      );
      assert.strictEqual(
        await resolveTsconfigPathImport('@routes/.hidden', tmpDir, parsed, ['.ts']),
        './.hidden.ts',
      );
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
