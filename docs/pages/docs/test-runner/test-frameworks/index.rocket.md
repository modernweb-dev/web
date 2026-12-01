```js server
export const config = {
  path: '/docs/test-runner/test-frameworks/',
  metadata: {
    title: 'Test Frameworks',
  },
  menu: {
    iconName: 'file-text',
    order: 4,
  },
};
export { layout, components } from '../../../layout.mjs';
```

<span id="test-runner-test-frameworks"></span>

# Test Frameworks

Test frameworks load and run your tests in the browser, and provide the framework needed to define your tests.

You can use any test framework with web test runner, but it does require a small wrapper around the framework to communicate the test results from the browser back to the test runner. Right now we only have a test framework implementation for Mocha, which is used by default in the test runner.
