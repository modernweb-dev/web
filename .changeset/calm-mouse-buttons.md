---
'@web/test-runner-commands': patch
---

When resetting the mouse in Playwright, release only buttons that are still pressed. This avoids opening the browser's context menu with a stray right-button release.
