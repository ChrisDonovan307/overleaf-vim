# 04 — Palette commands

Read `00-context.md` and the Outcome of `01-core-and-spike.md` first, especially spike question 4.
Files: `overleaf-vim.user.js`, `test/palette.test.js`.
Commit when done.

## Goal

Replace the stubs for every `palette.*` Command. Each one runs its Palette command by driving the Palette.

## 1. TDD: pure functions (`test/palette.test.js`)

**`findExactRow(titles, label)`** → index or `-1`. `titles` are the rows' title texts.
- Exact match → its index, even when it isn't the first row. For example, `['View: Split view', 'View: PDF only']` with `'View: PDF only'` → 1.
- Compare after trimming leading and trailing whitespace on both sides.
- A label that is only a prefix of a title is not a match: `'Close tab'` must not match `'Close other tabs'`, and the other way round.
- `['No matches']` → `-1`.

**`paletteQuery(label)`** → `'>' + label`.

**Every `PALETTE` label** is exactly the string in 00. This is already covered by step 01's test; extend it if any label changed.

## 2. Browser glue (manual check)

`runPalette(label)`, async:
1. If `.command-palette` isn't open, open it by dispatching `new KeyboardEvent('keydown', { key: 'p', ctrlKey: true, bubbles: true })` on `window`. Use the method that spike question 4 found works.
2. Wait for `.command-palette-input input`. Poll every animation frame, with a 1000 ms limit.
3. Set its value in a way React notices:
   ```js
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, paletteQuery(label))
   input.dispatchEvent(new Event('input', { bubbles: true }))
   ```
4. Until the 1000 ms limit, after each animation frame:
   - collect the `.command-palette-result-title` text of every `li.command-palette-result`
   - run `findExactRow` on them
   - when it finds a row, `.click()` that row's `button[role=menuitem]` and stop.
5. If the limit runs out, close the Palette (dispatch the same `Ctrl+P` toggle, or `Escape` on the input). Then `console.warn('overleaf-vim: palette command not available:', label)`.
   - This is normal when the command's own conditions don't hold, for example `Close tab` with no tabs open.

Allow only one run at a time. Ignore a new palette Command while one is still running.

**Manual checklist** (each key from the Editor, using Normal mode for `<Space>` keys):
- [ ] `Ctrl+Alt+w` closes the current tab, `Ctrl+Alt+o` closes the other tabs, and `Ctrl+Alt+v` opens the PDF in a new browser tab, all from Insert mode too.
- [ ] `<Space>fn` / `fd` / `fu` open the new file, new folder and upload dialogs.
- [ ] `<Space>vs` / `ve` / `vp` / `vt` change the layout. `<Space>vf` toggles focus mode, or warns if the feature is off for this account.
- [ ] `<Space>,` opens settings, `<Space>wc` shows the word count, and `<Space>hh` shows version history.
- [ ] `<Space>cr` / `cx` / `jp` / `jc` / `ac` and the `<Space>i…` inserts run their commands.
- [ ] Temporarily give a binding a misspelled label: the key warns in the console and leaves no Palette open.
- [ ] The Palette doesn't stay on screen afterwards, apart from a brief flash.

## Outcome

**Nothing was checked on live Overleaf** (no browser available). Only the pure functions are tested (`test/palette.test.js`); `runPalette` is unexercised. Every manual checklist item above is unchecked, as is spike question 4 (does a synthetic `Ctrl+P` keydown on `window` open the Palette from a focused vim Editor?).

Implemented as specced: `findExactRow`, `paletteQuery`, async `runPalette(label)`, and every `palette.*` Command is now `() => runPalette(PALETTE[name])`.

Deviations / decisions:
- Both waits (input, then exact row) share one helper polling per animation frame against a 1000 ms `performance.now()` deadline; the row wait gets its own fresh 1000 ms.
- On timeout the Palette is closed with the `Ctrl+P` toggle, only if `.command-palette` is still in the DOM. `Escape` was not used.
- A busy flag (cleared in `finally`) drops palette Commands pressed during a run.
- Events are created and dispatched from the content-script `window`, not `pageWindow`. This should reach page listeners in content mode, and the prototype value setter is called on the native input so React's value tracker is bypassed as intended. If live testing shows the keydown or input event is ignored in content mode, try `new pageWindow.KeyboardEvent` / `pageWindow.HTMLInputElement.prototype`.

Risks: `requestAnimationFrame` is paused in background tabs, so a run started then would stall until the tab is visible (the deadline then expires). The Palette's 25 ms query debounce could briefly show stale rows from a previous query; an exact label match on them would still be the right command.
