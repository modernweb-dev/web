```js server
export const config = {
  path: '/docs/test-runner/reporters/dot/',
  metadata: {
    title: 'Dot',
  },
  menu: {
    iconName: 'file-text',
    order: 40,
  },
};
export { layout, components } from '../../../layout.mjs';
```

<span id="reporters-dot"></span>

# Dot

Mocha-style dot reporter for Web Test Runner

## Example

```js
import { dotReporter } from '@web/test-runner';

export default {
  nodeResolve: true,
  reporters: [dotReporter()],
};
```
