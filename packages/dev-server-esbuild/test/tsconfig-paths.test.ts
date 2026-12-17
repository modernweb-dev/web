import assert from 'node:assert/strict';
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
});
