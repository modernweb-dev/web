---
'@web/dev-server-esbuild': patch
---

Resolve `compilerOptions.paths` (and `baseUrl`) aliases from `tsconfig.json` in `EsbuildPlugin.resolveImport`.
