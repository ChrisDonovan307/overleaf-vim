# 04 — Palette commands

Read `00-context.md` and the Outcome of `01-core-and-spike.md` first, especially spike question 4.
Files: `underleaf.user.js`, `test/palette.test.js`.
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
5. If the limit runs out, close the Palette (dispatch the same `Ctrl+P` toggle, or `Escape` on the input). Then `console.warn('underleaf: palette command not available:', label)`.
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

_(filled in by the implementing agent)_
