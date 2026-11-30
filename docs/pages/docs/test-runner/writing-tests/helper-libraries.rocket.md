```js server
export const config = {
  path: '/docs/test-runner/writing-tests/helper-libraries/',
  metadata: {
    title: 'Helper Libraries',
  },
  menu: {
    iconName: 'file-text',
    order: 30,
  },
};
export { layout, components } from '../../../layout.mjs';
```

<span id="writing-tests-helper-libraries"></span>

# Helper Libraries

Not all helper libraries ship es modules which are usable in the browser. On this page we collect libraries which are available as es modules. If need to use a library with another module format, you can follow the instructions at the bottom of the [es modules page](/guides/going-buildless/es-modules/)

## General libraries

[@open-wc/testing](https://github.com/open-wc/open-wc/tree/master/packages/testing) is a general-purpose library, including assertions via chai, HTML test fixtures, a11y tests, and test helpers. It is an opinionated implementation that brings together multiple libraries.

## Assertions

[chai](https://www.npmjs.com/package/chai) is a popular assertion library.

```js
import { expect } from 'chai';

expect(undefined).to.not.be.a('function');
```

## Chai plugins

- [@open-wc/semantic-dom-diff](https://www.npmjs.com/package/@open-wc/semantic-dom-diff) for diffing HTML
- [chai-a11y-axe](https://www.npmjs.com/package/chai-a11y-axe) for testing accessibility

## Testing helpers

[@open-wc/testing-helpers](https://www.npmjs.com/package/@open-wc/testing-helpers) contains useful helper functions for setting up snippets of HTML test fixtures, and testing async behavior

## Mocking

For stubbing and mocking, we recommend [sinon](https://www.npmjs.com/package/sinon). Check the [mocking page](/docs/test-runner/writing-tests/mocking/) for more.
