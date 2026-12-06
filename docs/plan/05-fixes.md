# 05 — Fixes from first live use

Read `00-context.md` first.
Files: `overleaf-vim.user.js`, `test/core.test.js`, `README.md`.

## Reported

1. `Ctrl+1` should move focus from the File tree to the Editor.
2. In Tree mode, `h` and `l` don't open or close folders.
3. After `<Space>fn` or another Palette command, focus leaves the Editor and only the mouse brings it back.
4. With an image tab active (and other files too), `Ctrl+Alt+h`/`l` and the other tab keys do nothing.

## Causes and fixes

1. Unbound. Added `C-1` → `editor.focus` in the `editor` scope and `C-1` → `tree.exit` in the `tree` scope.
2. Two wrong DOM facts in 00, now corrected there (checked in `file-tree-folder.tsx` and `file-tree-folder-list.tsx`):
   - Folder `li`s have no tabindex, so `focusRow` couldn't put the Tree cursor on a folder. It now sets `tabIndex = -1` first.
   - A folder's children render in a `ul` next to the folder `li`, not inside it, so every row read as depth 0. Depth now counts `ul[role=tree]` ancestors below the root list.
3. The Palette runs a command before it closes, so a dialog the command opens records the Palette input as the element to give focus back to. That input is gone when the dialog closes, so focus falls to `body`. After each Palette run, overleaf-vim waits until no visible `.modal`, `[aria-modal=true]` or `.command-palette` has been on screen for 300 ms, then focuses the Editor if focus is still on `body`.
4. `editor`-scope keys required focus inside `.cm-editor`. Overleaf has one Editor and gives it the class `hidden` whenever the open entity isn't a doc (`layout/editor.tsx`), and when switching from an image to a doc it stays hidden until the doc loads. So focus sat on `body` and every key was dropped, for images and for docs opened from them.
   - `editor`-scope keys now apply anywhere except dialogs and text fields (inputs, contenteditable outside the Editor). `C-1` also works in text fields, since it never types text.
   - Tab switches and opening a file from the tree pick up focus that fell to `body` and put it in a **visible** Editor, for up to 3 s while the doc loads. They never take focus from a real element. Opening from the tree blurs the row so the hold can pick it up. Moving the Tree cursor cancels the hold.
   - Only a visible `.cm-content` is focused (`checkVisibility`), so keys never go into the hidden Editor behind an image preview.
   - Follow-up after live use: on an image tab, focus lands on an off-screen helper `textarea` (`left: -9999px`), not on `body`. As a `textarea` it counted as a text field, so keys were dropped and the focus hold never fired. Focus on an element fully outside the viewport (`offscreen`) now counts as lost, like `body`. `@version` bumped to 0.1.1 so userscript managers pick up the change.

**Manual checklist:**
- [ ] From Tree mode, `Ctrl+1` returns to the Editor; Firefox doesn't switch to browser tab 1.
- [ ] From the Editor, `Ctrl+1` does nothing visible and Firefox doesn't switch tabs.
- [ ] In Tree mode, `j`/`k` land on folders. `l` expands, then moves in; `h` moves to the parent, then collapses. `Enter` on a folder toggles it.
- [ ] After `<Space>fn` and cancelling the dialog, typing goes into the Editor. Same after `<Space>vs` and `<Space>wc`.
- [ ] With an image tab active, `Ctrl+Alt+h`/`l`, `Ctrl+Alt+1`…`9`, `Ctrl+Alt+e` and `Ctrl+Alt+w` work.
- [ ] Switching to a `.bib` or `.tex` tab, the cursor is in the Editor and typing works at once.
- [ ] Typing in a dialog's text field (for example the new file name) is not intercepted by `Ctrl+Alt` keys.

## Outcome

- Not checked on live Overleaf; all checklist items above are unchecked.
- Live finding: with an image tab active, `document.activeElement` is Overleaf's off-screen "Invisible element to manage focus" `textarea`, so the image-tab item failed until the `offscreen` follow-up. The follow-up itself isn't checked live yet.
- Any off-screen text field now loses its protection from `Ctrl+Alt` keys. None that takes typing is known.
- The folder facts come from Overleaf's open-source `main`, which may differ from overleaf.com.
- Deviation from 00: `editor`-scope keys no longer require Editor focus (decision updated in 00 at the user's request).
- `C-1` is read from `key`, not `code`, so on layouts where Ctrl+1 doesn't give `key: '1'` (for example AZERTY) it won't match.
- Firefox's `Ctrl+1` tab switch (`key_selectTab1`) isn't a reserved shortcut, so the page can block it.
- While Tree mode is on, `C-1` inside the rename box isn't handled, so Firefox switches to browser tab 1. Press `Esc` first.
- A dialog that opens more than 300 ms after the Palette closes can still drop focus to `body` when it closes. `C-1` recovers.
- After Tree mode has visited a folder, clicking that folder row with the mouse shows the focus outline, as file rows already do.
