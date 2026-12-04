---
title: 'Test Runner: Writing Tests'
sidebar:
  order: 40
  label: 'Writing Tests'
---

Web test runners reads the configured test files, and runs them inside each of the configured browsers. Each test file runs in it's own browser environment, there is no shared state between tests. This enables concurrency and keeps tests isolated.
