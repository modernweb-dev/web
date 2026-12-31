const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { readConfig } = require('../src/index');

const configName = 'my-project.config';
const packageCjsPath = path.resolve(__dirname, 'fixtures', 'package-cjs');
const packageMjsPath = path.resolve(__dirname, 'fixtures', 'package-mjs');

describe('cjs package', () => {
  it('can load commonjs-in-.cjs', async () => {
    const result = await readConfig(
      configName,
      undefined,
      path.resolve(packageCjsPath, 'commonjs-in-.cjs'),
    );
    assert.deepStrictEqual(result, { foo: 'bar' });
  });

  it('can load commonjs-in-.js', async () => {
    const result = await readConfig(
      configName,
      undefined,
      path.resolve(packageCjsPath, 'commonjs-in-.js'),
    );
    assert.deepStrictEqual(result, { foo: 'bar' });
  });

  it('can load module-in-.mjs', async () => {
    const result = await readConfig(
      configName,
      undefined,
      path.resolve(packageCjsPath, 'module-in-.mjs'),
    );
    assert.deepStrictEqual(result, { foo: 'bar' });
  });

  it('throws when loading module-in-.cjs', async () => {
    await assert.rejects(
      () => readConfig(configName, undefined, path.resolve(packageCjsPath, 'module-in-.cjs')),
      /You are using es module syntax in a config loaded as CommonJS module./,
    );
  });

  it('throws when loading module-in-.js', async () => {
    await assert.rejects(
      () => readConfig(configName, undefined, path.resolve(packageCjsPath, 'module-in-.js')),
      /You are using es module syntax in a config loaded as CommonJS module./,
    );
  });

  it('throws when loading commonjs-in-.mjs', async () => {
    await assert.rejects(
      () => readConfig(configName, undefined, path.resolve(packageCjsPath, 'commonjs-in-.mjs')),
      /You are using CommonJS syntax such as "require" or "module.exports" in a config loaded as es module./,
    );
  });
});

describe('mjs package', () => {
  it('can load commonjs-in-.cjs', async () => {
    const result = await readConfig(
      configName,
      undefined,
      path.resolve(packageMjsPath, 'commonjs-in-.cjs'),
    );
    assert.deepStrictEqual(result, { foo: 'bar' });
  });

  it('throws when loading commonjs-in-.js', async () => {
    await assert.rejects(
      () => readConfig(configName, undefined, path.resolve(packageMjsPath, 'commonjs-in-.js')),
      /You are using CommonJS syntax such as "require" or "module.exports" in a config loaded as es module./,
    );
  });

  it('throws when loading commonjs-in-.mjs', async () => {
    await assert.rejects(
      () => readConfig(configName, undefined, path.resolve(packageMjsPath, 'commonjs-in-.mjs')),
      /You are using CommonJS syntax such as "require" or "module.exports" in a config loaded as es module./,
    );
  });

  it('throws when loading module-in-.cjs', async () => {
    await assert.rejects(
      () => readConfig(configName, undefined, path.resolve(packageCjsPath, 'module-in-.cjs')),
      /You are using es module syntax in a config loaded as CommonJS module./,
    );
  });

  it('can load module-in-.js', async () => {
    const result = await readConfig(
      configName,
      undefined,
      path.resolve(packageMjsPath, 'module-in-.js'),
    );
    assert.deepStrictEqual(result, { foo: 'bar' });
  });

  it('can load module-in-.mjs', async () => {
    const result = await readConfig(
      configName,
      undefined,
      path.resolve(packageMjsPath, 'module-in-.mjs'),
    );
    assert.deepStrictEqual(result, { foo: 'bar' });
  });
});

it('stops looking for package.json after checking the filesystem root', async t => {
  const fs = require('node:fs/promises');
  const getPackageType = require('../src/getPackageType');
  const root = path.parse(__dirname).root;
  const checked = [];

  // Bound the walk even if it tries to visit the root again.
  t.mock.method(fs, 'access', async file => {
    checked.push(file);
    if (file !== root || checked.length > 1) {
      throw new Error('Not found');
    }
  });

  assert.equal(await getPackageType(root), 'commonjs');
  assert.deepStrictEqual(checked, [root, path.join(root, 'package.json')]);
});
