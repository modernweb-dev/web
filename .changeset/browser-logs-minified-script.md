---
'@web/browser-logs': patch
---

Minify the browser script injected into pages. The compiled serialize and logUncaughtErrors files are now minified during the package build, so the script assembled by `browserScript` and injected by `@web/test-runner-core` into every test page is smaller.
