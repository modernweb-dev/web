---
'@web/browser-logs': patch
---

Keep the rest of a log payload when a constructor or function name is a reserved word. `class`, `function`, `null` and other reserved words match the identifier pattern but cannot name a function, so building one threw a `SyntaxError` out of `JSON.parse` and `deserialize` discarded the whole payload. The name now falls back to the usual placeholder and every other value in the message survives.
