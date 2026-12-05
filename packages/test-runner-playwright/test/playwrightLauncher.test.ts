import type { TestRunnerCoreConfig } from '@web/test-runner-core';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import os from 'os';
import { runIntegrationTests } from '../../../integration/test-runner/index.ts';
import { playwright, playwrightLauncher } from '../dist/index.js';

describe('test-runner-playwright chromium', { timeout: 100000 }, () => {
  function createConfig() {
    return { browsers: [playwrightLauncher({ product: 'chromium' })] };
  }

  runIntegrationTests(createConfig, {
    basic: true,
    many: true,
    focus: true,
    groups: true,
    parallel: true,
    testFailure: true,
    locationChanged: true,
  });
});

it('retries a failed connection and shares one connected browser across sessions', async () => {
  const server = await playwright.chromium.launchServer();
  let connections = 0;
  const launcher = playwrightLauncher({
    async connectBrowser() {
      connections += 1;
      if (connections === 1) {
        throw new Error('Temporary browser connection failure');
      }
      return playwright.chromium.connect(server.wsEndpoint());
    },
  });

  try {
    await launcher.initialize({ coverage: false } as TestRunnerCoreConfig, []);
    try {
      await assert.rejects(
        launcher.startSession('failed', 'about:blank'),
        /Temporary browser connection failure/,
      );
      await Promise.all([
        launcher.startSession('first', 'data:text/html,<title>First session</title>'),
        launcher.startSession('second', 'data:text/html,<title>Second session</title>'),
      ]);

      assert.equal(connections, 2);
      assert.equal(await launcher.getPage('first').title(), 'First session');
      assert.equal(await launcher.getPage('second').title(), 'Second session');
      assert.notEqual(launcher.getPage('first').context(), launcher.getPage('second').context());
      await Promise.all([launcher.stopSession('first'), launcher.stopSession('second')]);
    } finally {
      await launcher.stop();
    }

    const browser = await playwright.chromium.connect(server.wsEndpoint());
    try {
      assert.equal(browser.contexts().length, 0);
    } finally {
      await browser.close();
    }
  } finally {
    await server.close();
  }
});

describe('test-runner-playwright webkit', { timeout: 100000 }, () => {
  function createConfig() {
    return { browsers: [playwrightLauncher({ product: 'webkit' })] };
  }

  runIntegrationTests(createConfig, {
    basic: true,
    many: true,
    focus: true,
    groups: true,
    parallel: true,
    testFailure: true,
    locationChanged: true,
  });
});

if (os.platform() !== 'win32') {
  describe('test-runner-playwright firefox', { timeout: 100000 }, () => {
    function createConfig() {
      return { browsers: [playwrightLauncher({ product: 'firefox' })] };
    }

    runIntegrationTests(createConfig, {
      basic: true,
      many: true,
      focus: true,
      groups: true,
      // firefox doesn't like parallel in the CI
      parallel: false,
      testFailure: true,
      locationChanged: true,
    });
  });

  describe('test-runner-playwright all', { timeout: 100000 }, () => {
    function createConfig() {
      return {
        browsers: [
          playwrightLauncher({ product: 'chromium' }),
          playwrightLauncher({ product: 'firefox' }),
          playwrightLauncher({ product: 'webkit' }),
        ],
      };
    }

    runIntegrationTests(createConfig, {
      basic: true,
      many: true,
      focus: true,
      groups: true,
      parallel: false,
      testFailure: false,
      locationChanged: false,
    });
  });
}
