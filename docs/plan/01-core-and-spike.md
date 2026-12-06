# 01 — Script skeleton, key handling, Keymap, Vim access spike

Read `00-context.md` first.
Files: `underleaf.user.js`, `test/core.test.js`.
Commit when done (see `AGENTS.md` for the format).

## Goal

Build the skeleton that steps 02–04 plug into:
- a userscript that loads on Overleaf
- a key normaliser
- the full Keymap with stub Commands
- Editor-scope dispatch
- a working way to run Normal-mode sequences

Also settle the open question from 00: can the script reach the vim API under Overleaf's CSP?

## 1. Spike first (manual, before any production code)

Make a throwaway userscript to answer these on live overleaf.com in Firefox with Violentmonkey:

1. With `@inject-into page` and `@run-at document-start`, does the script run at all, or does CSP block it?
2. Does a `window` listener for `UNSTABLE_editor:extensions` receive the event? Can it call `e.detail.CodeMirrorVim.Vim.map('gt', …)`, or `defineAction` + `mapCommand`, and does the mapping fire?
3. If page injection fails: with `@inject-into content`, does `e.detail` work directly? Does it work through `e.wrappedJSObject.detail`? Does a callback passed to `Vim.defineAction` need `exportFunction(fn, unsafeWindow)`?
4. Does `window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', ctrlKey: true, bubbles: true }))` open the Palette? Run it from the injected context, while the Editor has focus. Step 04 relies on this.
5. Can a capturing `keydown` listener on `window` see `Ctrl+Alt+h` before CodeMirror in **Insert** mode, and stop it with `preventDefault` + `stopImmediatePropagation`?

Write the results in an `## Outcome` section at the bottom of this file. Then build **one** path for Normal-mode keys, not both:
- **Path A (vim API reachable):** register `gt`, `gT` and every `<Space>…` key through `Vim.defineAction` + `Vim.mapCommand(keys, 'action', name, {}, { context: 'normal' })`. Vim handles sequences and timeouts.
- **Path B (unreachable):** a capturing `keydown` listener plus an `isNormalMode()` check on the DOM (see 00), with a sequence buffer (1000 ms timeout).
  - Swallow `<Space>` and the keys after it.
  - For `gt`/`gT`: let `g` through to vim, intercept the following `t`/`T` within the timeout, then send `Escape` to vim so its pending `g` is cleared.
  - Record anything that behaves oddly in the Outcome section.

## 2. TDD: pure functions (`test/core.test.js`, write each test first and watch it fail)

**`keyName(e)`** turns a `KeyboardEvent`-like object `{ key, code, ctrlKey, altKey, shiftKey, metaKey }` into a Keymap key.
- With Ctrl+Alt, build the name from `code`, so keyboard layouts and AltGr can't change it:
  - `{ctrlKey, altKey, code:'KeyH'}` → `'C-A-h'`
  - `{ctrlKey, altKey, code:'Digit1'}` → `'C-A-1'`
  - `{ctrlKey, altKey, shiftKey, code:'KeyH'}` → `'C-A-S-h'` (unbound, so it must not match `C-A-h`)
- With Ctrl only: `{ctrlKey, key:'d'}` → `'C-d'`.
- With no modifiers, return `key` as is: `'j'`, `'G'`, `'Enter'`, `'Escape'`.
- `metaKey` set → `null`, so Super combinations are never handled.

**Keymap integrity:**
- `KEYMAP` has exactly the three scopes `editor`, `normal` and `tree`, with the keys and Command names in 00. Check them with a table-driven test.
- Every Command name in `KEYMAP` exists in the list of Command names. Export `COMMAND_NAMES`, or derive them from `KEYMAP` and `PALETTE`, so the test runs without a browser.
- Every `palette.*` Command has a label in `PALETTE`, and every label is exactly the one in 00.
- **README sync:** every key in every scope appears in `README.md` written as `` `key` ``, so the README can't drift from the Keymap.

**`dispatch(scope, key)`**, or an equivalent lookup: returns the Command name, or `undefined` for unbound keys.

## 3. Browser glue (manual check)

- Header:
  ```
  // ==UserScript==
  // @name        underleaf
  // @namespace   underleaf
  // @version     0.1.0
  // @description Vim-style keyboard navigation for Overleaf
  // @match       https://www.overleaf.com/project/*
  // @run-at      document-start
  // @inject-into <page|content, from the spike>
  // @grant       <none, or whatever the spike needs>
  // ==/UserScript==
  ```
- `COMMANDS`: every Command name maps to a function. In this step, every stub except the palette ones does `console.debug('underleaf', name)`. Steps 02–04 replace the stubs.
- A capturing `keydown` listener on `window` for the `editor` scope:
  - Act only if the Editor has focus and `keyName(e)` is bound.
  - Then call `e.preventDefault()` and `e.stopImmediatePropagation()` and run the Command.
  - Unbound keys pass through untouched.
- Normal-mode registration through path A or B.
- Leave a hook so step 03 can switch dispatch to the `tree` scope while Tree mode is active, for example a `mode` variable (`'editor' | 'tree'`).

**Manual checklist:**
- [ ] The script loads on a project page; check the console for `underleaf loaded`.
- [ ] In Insert mode, `Ctrl+Alt+h` logs `tab.prev` and inserts nothing.
- [ ] In Normal mode, `gt` logs `tab.nextWrap`, and `<Space>fn` logs `palette.newFile`.
- [ ] In Insert mode, `gt` types "gt", and `<Space>` types a space.
- [ ] `gg`, `gj` and `dd` still work in Normal mode.
- [ ] Unbound keys like `Ctrl+Alt+Up` (clone cursor) still do what Overleaf does.

## Outcome

_(filled in by the implementing agent: spike answers, chosen path, surprises)_
