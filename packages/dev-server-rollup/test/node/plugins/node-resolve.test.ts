import rollupCommonjs from '@rollup/plugin-commonjs';
import rollupNodeResolve from '@rollup/plugin-node-resolve';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import path from 'path';

import { assertIncludes, fetchText } from '../../../../../test-helpers/node.js';
import { fromRollup } from '../../../dist/index.js';
import { createTestServer } from '../test-helpers.ts';

const nodeResolve = fromRollup(rollupNodeResolve, {}, { throwOnUnresolvedImport: true });
const commonjs = fromRollup(rollupCommonjs);

describe('@rollup/plugin-node-resolve', () => {
  it('can resolve imports', async () => {
    const { server, host } = await createTestServer({
      plugins: [nodeResolve()],
    });

    try {
      const text = await fetchText(`${host}/app.js`);
      assertIncludes(text, "import moduleA from './node_modules/module-a/index.js'");
    } finally {
      server.stop();
    }
  });

  it('can resolve imports in extensionless pages', async () => {
    const { server, host } = await createTestServer({
      plugins: [
        nodeResolve(),
        {
          name: 'test',
          serve(ctx) {
            if (ctx.path === '/index') {
              return { body: '<script type="module">import \'module-a\';</script>', type: 'html' };
            }
          },
        },
      ],
    });

    try {
      const text = await fetchText(`${host}/index`);
      assertIncludes(text, "import './node_modules/module-a/index.js'");
    } finally {
      server.stop();
    }
  });

  it('can resolve imports in inline scripts', async () => {
    const { server, host } = await createTestServer({
      plugins: [nodeResolve()],
    });

    try {
      const text = await fetchText(`${host}/index.html`);
      assertIncludes(text, "import './node_modules/module-a/index.js';");
    } finally {
      server.stop();
    }
  });

  it('can resolve private imports in inline scripts', async () => {
    const { server, host } = await createTestServer({
      rootDir: path.resolve(import.meta.dirname, '..', 'fixtures', 'private-imports'),
      plugins: [nodeResolve()],
    });

    try {
      const text = await fetchText(`${host}/index.html`);
      console.log(text);
      assertIncludes(text, "import './internal-a.js';");
    } finally {
      server.stop();
    }
  });

  it('throws when trying to access files from the package directly if they are not exposed in the export map', async () => {
    const { server, host } = await createTestServer({
      rootDir: path.resolve(import.meta.dirname, '..', 'fixtures', 'private-imports'),
      plugins: [nodeResolve()],
    });

    try {
      const response = await fetch(`${host}/import-private-directly.html`);
      assert.equal(response.status, 500);
    } finally {
      server.stop();
    }
  });

  it('throws on unresolved bare imports', async () => {
    const { server, host } = await createTestServer({
      plugins: [
        nodeResolve(),
        {
          name: 'test',
          serve(ctx) {
            if (ctx.path === '/test-app.js') {
              return 'import "non-existing"';
            }
          },
        },
      ],
    });

    try {
      const response = await fetch(`${host}/test-app.js`);
      assert.equal(response.status, 500);
    } finally {
      server.stop();
    }
  });

  it('does not throw on unresolved relative or absolute imports', async () => {
    const { server, host } = await createTestServer({
      plugins: [
        nodeResolve(),
        {
          name: 'test',
          serve(ctx) {
            if (ctx.path === '/test-app.js') {
              return 'import "/non-existing.js"; import "./src/non-existing.js";';
            }
          },
        },
      ],
    });

    try {
      const text = await fetchText(`${host}/test-app.js`);
      assert.equal(text, 'import "/non-existing.js"; import "./src/non-existing.js";');
    } finally {
      server.stop();
    }
  });

  it('node modules resolved outside root directory with matching basename via symlink are rewritten', async () => {
    const { server, host } = await createTestServer({
      rootDir: path.resolve(import.meta.dirname, '..', 'fixtures', 'resolve-outside-dir'),
      plugins: [nodeResolve()],
    });

    try {
      const responseText = await fetchText(`${host}/src/app.js`);
      assertIncludes(
        responseText,
        "import moduleB from '/__wds-outside-root__/1/resolve-outside-dir-foo/index.js'",
      );
    } finally {
      server.stop();
    }
  });

  it('node modules resolved outside root directory are rewritten', async () => {
    const { server, host } = await createTestServer({
      rootDir: path.resolve(import.meta.dirname, '..', 'fixtures', 'resolve-outside-dir', 'src'),
      plugins: [nodeResolve()],
    });

    try {
      const responseText = await fetchText(`${host}/app.js`);
      assertIncludes(
        responseText,
        "import moduleA from '/__wds-outside-root__/1/node_modules/module-a/index.js'",
      );
    } finally {
      server.stop();
    }
  });

  it('files outside root directory can import files inside root directory', async () => {
    const { server, host } = await createTestServer({
      rootDir: path.resolve(
        import.meta.dirname,
        '..',
        'fixtures',
        'circular-outside-root',
        'node_modules',
        'package-inside',
      ),
      plugins: [nodeResolve()],
    });

    try {
      const outsideUrl = '/__wds-outside-root__/1/package-outside/index.js';
      const insideText = await fetchText(`${host}/index.js`);
      assertIncludes(insideText, `import '${outsideUrl}'`);

      const outsideText = await fetchText(`${host}${outsideUrl}`);
      const [, specifier] = outsideText.match(/import '(.*)'/)!;
      assert.equal(new URL(specifier, `${host}${outsideUrl}`).href, `${host}/index.js`);
    } finally {
      server.stop();
    }
  });

  it('node modules resolved outside root directory are rewritten with commonjs', async () => {
    const { server, host } = await createTestServer({
      rootDir: path.resolve(import.meta.dirname, '..', 'fixtures', 'resolve-outside-dir', 'src'),
      plugins: [commonjs(), nodeResolve()],
    });

    try {
      const responseText = await fetchText(`${host}/app.js`);
      assertIncludes(
        responseText,
        "import moduleA from '/__wds-outside-root__/1/node_modules/module-a/index.js'",
      );
    } finally {
      server.stop();
    }
  });
});
