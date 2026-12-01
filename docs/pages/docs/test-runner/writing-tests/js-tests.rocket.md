```js server
export const config = {
  path: '/docs/test-runner/writing-tests/js-tests/',
  metadata: {
    title: 'JS Tests',
  },
  menu: {
    iconName: 'file-text',
    order: 10,
  },
};
export { layout, components } from '../../../layout.mjs';
```

<span id="writing-tests-js-tests"></span>

# JS Tests

Javascript files are loaded by the test framework that is configured. The default test framework is mocha, which loads your test as a standard browser es module. You can use module imports to import your code and any modules you want to use for testing.

For example:

```js
import { expect } from 'chai';
import { myFunction } from '../src/myFunction.js';

describe('myFunction', () => {
  it('adds two numbers together', () => {
    expect(myFunction(1, 2)).to.equal(3);
  });
});
```

See the [Test frameworks](/docs/test-runner/test-frameworks/) and [es modules](/guides/going-buildless/es-modules/) sections for more information.
