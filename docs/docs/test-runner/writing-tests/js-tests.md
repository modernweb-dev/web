---
title: 'Writing Tests: JS Tests'
sidebar:
  order: 50
  label: 'JS Tests'
---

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

See the [Test frameworks](../test-frameworks/index.md) and [es modules](../../../guides/going-buildless/es-modules.md) sections for more information.

## Reusing a Storybook story

If a Web Components story is a function that returns a Lit template, you can import it in a test and pass the result to a fixture. For example, put the default label in the story so that the test renders the same example as Storybook.

```js
// stories/my-button.stories.js
import { html } from 'lit';
import '../src/my-button.js';

export default { title: 'My Button' };

export const Save = ({ label }) => html`<my-button>${label}</my-button>`;
Save.args = { label: 'Save' };
```

```js
// test/my-button.test.js
import { expect, fixture } from '@open-wc/testing';
import { Save } from '../stories/my-button.stories.js';

it('displays the story label', async () => {
  const button = await fixture(Save(Save.args));
  expect(button.textContent).to.equal('Save');
});
```

You can also pass `Save({ ...Save.args, label: 'Save as' })` to try another label without changing the story. With other frameworks, pass the result of the story function to the framework's render helper instead of `fixture`.

Calling the function directly skips Storybook's decorators, loaders and `play` function. If your story relies on those, use the portable stories API for your Storybook framework.
