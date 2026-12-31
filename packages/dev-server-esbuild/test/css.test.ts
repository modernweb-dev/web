import { createTestServer } from '@web/dev-server-core/test-helpers';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { esbuildPlugin } from '../dist/index.js';

describe('esbuildPlugin CSS', () => {
  for (const [path, options] of [
    ['/style.css', { css: true }],
    ['/style.custom-css', { loaders: { '.custom-css': 'css' } }],
    ['/style.global', { loaders: { '.global': 'global-css' } }],
    ['/style.local', { loaders: { '.local': 'local-css' } }],
  ] as const) {
    it(`transforms ${path} and serves it as CSS`, async () => {
      const { server, host } = await createTestServer({
        rootDir: import.meta.dirname,
        plugins: [
          {
            name: 'test',
            serve() {
              return 'a { color: #ff000080; }';
            },
          },
          esbuildPlugin({ ...options, target: 'chrome60' }),
        ],
      });

      try {
        const response = await fetch(`${host}${path}`);
        const text = await response.text();

        assert.strictEqual(response.status, 200);
        assert.strictEqual(response.headers.get('content-type'), 'text/css; charset=utf-8');
        assert.match(text, /rgba\(/);
      } finally {
        server.stop();
      }
    });
  }
});
