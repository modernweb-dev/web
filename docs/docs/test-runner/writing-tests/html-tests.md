---
title: 'Writing Tests: HTML Tests'
sidebar:
  order: 60
  label: 'HTML Tests'
---

HTML files are loaded in the browser as is, and are not processed by a test framework. This way you have full control over the test environment. Depending on which test framework you're using, the way you run your tests can be a little different.

For most Mocha tests, use `runTests` from `@web/test-runner-mocha`. It sets up Mocha with your test runner configuration, waits for your callback to finish registering tests, then runs them and reports the results. If you import tests in the callback, `await` the import so Mocha runs those tests too.

```html
<html>
  <body>
    <script type="module">
      import { runTests } from '@web/test-runner-mocha';
      import { expect } from 'chai';

      runTests(async () => {
        // write your tests inline
        describe('HTML tests', () => {
          it('works', () => {
            expect('foo').to.equal('foo');
          });
        });

        // or import your test file
        await import('./my-test.js');
      });
    </script>
  </body>
</html>
```

If you need to call `mocha.setup()` and `mocha.run()` yourself, see [Writing HTML tests with Mocha](../test-frameworks/mocha.md#writing-html-tests).

Without a test framework, use the session functions from `@web/test-runner-core` directly. Your code must start the session and supply the test results:

```html
<html>
  <body>
    <script type="module">
      import {
        sessionStarted,
        sessionFinished,
        sessionFailed,
      } from '@web/test-runner-core/browser/session.js';

      try {
        // notify the test runner that we're alive
        sessionStarted();

        // run the actual tests, this is what you need to implement
        const testResults = await runTests();

        // notify tests run finished
        sessionFinished({
          // whether the test run passed
          passed: testResults.passed,
          // the test results
          testResults,
        });
      } catch (error) {
        // notify an error occurred
        sessionFailed(error);
      }
    </script>
  </body>
</html>
```
