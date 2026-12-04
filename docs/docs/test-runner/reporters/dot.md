---
title: 'Reporters: Dot'
sidebar:
  order: 300
  label: 'Dot'
---

Mocha-style dot reporter for Web Test Runner

## Example

```js
import { dotReporter } from '@web/test-runner';

export default {
  nodeResolve: true,
  reporters: [dotReporter()],
};
```
