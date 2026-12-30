---
title: 'Browser Launchers: Playwright'
sidebar:
  order: 170
  label: 'Playwright'
---

Run tests using [Playwright](https://www.npmjs.com/package/playwright), using a bundled versions of Chromium, Firefox, and/or Webkit.

## Usage

When using `@web/test-runner` regularly, you can use Playwright with the `--playwright` and `--browsers` flags:

```
# add the package
npm i --save-dev @web/test-runner-playwright

# add the flag
wtr test/**/*.test.js --node-resolve --playwright --browsers chromium firefox webkit
```

## Testing multiple browsers

For each browser, you can add a separate browser launcher

```js
import { playwrightLauncher } from '@web/test-runner-playwright';

export default {
  browsers: [
    playwrightLauncher({ product: 'chromium' }),
    playwrightLauncher({ product: 'firefox' }),
    playwrightLauncher({ product: 'webkit' }),
  ],
};
```

## Concurrency

You can override the concurrency of this specific browser launcher

```js
import { playwrightLauncher } from '@web/test-runner-playwright';

export default {
  browsers: [playwrightLauncher({ product: 'firefox', concurrency: 1 })],
};
```

## Customizing launch options

If you want to customize the playwright launcher options, you can add the browser launcher in the config.

You can find all possible launch options in the [official documentation](https://playwright.dev/docs/api/class-browsertype#browsertypelaunchoptions).

```js
import { playwrightLauncher } from '@web/test-runner-playwright';

export default {
  browsers: [
    playwrightLauncher({
      launchOptions: {
        headless: false,
        devtools: true,
        args: ['--some-flag'],
      },
    }),
  ],
};
```

## Connecting to an existing browser

`connectBrowser` can return a Playwright connection for regular test runs. Playwright's `connect` accepts a Playwright server endpoint, while `connectOverCDP` accepts a browser-level Chromium debugging endpoint.

```js
import { playwright, playwrightLauncher } from '@web/test-runner-playwright';

export default {
  browsers: [
    playwrightLauncher({
      product: 'chromium',
      async connectBrowser() {
        const endpoint = process.env.BROWSER_CDP_URL;
        if (!endpoint) {
          throw new Error('Set BROWSER_CDP_URL to a Chromium browser endpoint.');
        }
        try {
          return await playwright.chromium.connectOverCDP(endpoint);
        } catch {
          throw new Error('Could not connect to Chromium. Check the browser endpoint.');
        }
      },
    }),
  ],
};
```

Keep the complete endpoint in a secret and pass it unchanged. For an example of obtaining a browser-level URL, see the [Cloudbrowser connection guide](https://cloudbrowser.tv/docs/connections).

The browser needs to reach the test server over HTTP and WebSocket. Configure the test runner's `hostname` to an address the browser can reach. Chrome's localhost refers to the machine where Chrome runs. The runner closes its test contexts and disconnects at the end of the run. Debug sessions still launch a local Playwright browser.

## Customizing browser context and page

You can customize the way the browser context or playwright page is created. This allows configuring the test environment. Check the [official documentation](https://playwright.dev/docs/api/class-playwright) for all API options.

```js
import { playwrightLauncher } from '@web/test-runner-playwright';

export default {
  browsers: [
    playwrightLauncher({
      createBrowserContext: ({ browser, config }) => browser.newContext(),
      createPage: ({ context, config }) => context.newPage(),
    }),
  ],
};
```

Some examples:

### Emulate touch

```js
import { playwrightLauncher } from '@web/test-runner-playwright';

export default {
  browsers: [
    playwrightLauncher({
      product: 'webkit',
      createBrowserContext({ browser }) {
        return browser.newContext({ userAgent: 'custom user agent', hasTouch: true });
      },
    }),
  ],
};
```

### Emulate mobile browser

```js
import { playwrightLauncher, devices } from '@web/test-runner-playwright';

export default {
  browsers: [
    playwrightLauncher({
      product: 'webkit',
      createBrowserContext({ browser }) {
        return browser.newContext({ ...devices['iPhone X'] });
      },
    }),
  ],
};
```

### Configuring timezone

```js
import { playwrightLauncher } from '@web/test-runner-playwright';

export default {
  browsers: [
    playwrightLauncher({
      product: 'chromium',
      createBrowserContext({ browser }) {
        return browser.newContext({ timezoneId: 'Asia/Singapore' });
      },
    }),
  ],
};
```

### Using with Github Actions

Playwright needs browser binaries and system dependencies that the GitHub Actions runner does not include.
Install them with the Playwright CLI before you run your tests:

```yaml
- name: Install Playwright browsers
  run: npx playwright install --with-deps

- name: Run tests
  run: npm test
```

To install only the browsers that you use, pass their names, for example `npx playwright install --with-deps chromium`.

### CI / Docker

For other CI Environment setups as well as using Playwright with Docker, check out the official docs provided by Playwright.

https://playwright.dev/docs/ci
