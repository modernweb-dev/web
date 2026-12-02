---
'@web/test-runner-mocha': minor
---

Update the bundled `mocha` browser build from 10.8.2 to 12.0.3. The bundle no longer inlines the jsdiff patch parser, which is affected by CVE-2026-24001.
