---
'@web/config-loader': patch
---

Fall back to CommonJS instead of hanging when loading a `.js` config without a `package.json` in its directory or any parent directory.
