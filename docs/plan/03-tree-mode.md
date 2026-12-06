# 03 — Tree mode

Read `00-context.md` and the Outcome of `01-core-and-spike.md` first.
Files: `overleaf-vim.user.js`, `test/tree.test.js`.
Commit when done.

## Goal

Add `Ctrl+Alt+e`, which moves keyboard focus into the File tree and starts Tree mode. In Tree mode, vim-style keys move the Tree cursor and open files, as listed in the `tree` scope in 00.

## 1. Model

The pure functions work on a flat array of the rows that are **currently rendered**, in DOM order. Children of collapsed folders are not in the DOM:

```js
{ depth: 0, folder: true, expanded: false }   // a row
```

The parent of row `i` is the closest earlier row with a smaller `depth`.

## 2. TDD: pure functions (`test/tree.test.js`, write each test first)

Use one fixture tree for all tests:

```
0 main.tex
1 chapters/        (expanded)
2   intro.tex
3   method.tex
4 figures/         (collapsed)
5 refs.bib
```

**`treeMove(rows, cursor, cmd, pageSize)`** → new index. `cmd` is one of `down`, `up`, `top`, `bottom`, `halfDown`, `halfUp`.
- `down` from 5 → 5, and `up` from 0 → 0 (stop at the ends).
- `top` → 0. `bottom` → 5.
- `halfDown` with `pageSize` 2 from 4 → 5 (clamped). `halfUp` from 1 → 0.
- Empty `rows` → `-1`.

**`treeRight(rows, cursor)`** → `{ expand: i } | { move: j } | null`
- On 4, a collapsed folder → `{ expand: 4 }`.
- On 1, an expanded folder with children → `{ move: 2 }`.
- On an expanded folder with no children → `null`.
- On a file → `null`.

**`treeLeft(rows, cursor)`** → `{ collapse: i } | { move: j } | null`
- On 1, an expanded folder → `{ collapse: 1 }`.
- On 3 → `{ move: 1 }` (its parent).
- On 0, a top-level file → `null`.
- On 4, a collapsed top-level folder → `null`.

**`treeActivate(rows, cursor)`** → `{ open: i } | { toggle: i }`
- A file → `{ open }`. A folder → `{ toggle }`.

## 3. Browser glue (manual check)

**Reading rows:**
- Use `document.querySelectorAll('[data-testid=file-tree-list-root] li[role=treeitem]')`.
- `folder` = the row has an `aria-expanded` attribute. `expanded` = `aria-expanded === 'true'`.
- `depth` = the number of `li[role=treeitem]` ancestors.
- Re-read the rows after every action, because expanding a folder renders new rows. Wait one animation frame, or use a MutationObserver with a short timeout.

**Entering (`tree.enter`, `C-A-e` in the `editor` scope):**
- Set `mode = 'tree'`.
- Focus the open file's row (`li[role=treeitem].selected`).
- If that row isn't rendered (its folder is collapsed), expand its ancestors if you can find them. Otherwise focus row 0 and note this in the Outcome.

**While `mode === 'tree'`:**
- A capturing `keydown` listener dispatches through the `tree` scope. It acts only when `document.activeElement` is inside `[data-testid=file-tree]`, and **never** when the target is an `input` or `textarea` (Overleaf's rename box).
- Handled keys get `preventDefault()` and `stopImmediatePropagation()`. That stops Firefox's `Ctrl+D` (bookmark) and `Ctrl+U` (view source); record in the Outcome whether either one can't be stopped.
- `gg`: a two-key buffer with a 1000 ms timeout. A single `g` does nothing.

**Actions:**
- Move: `.focus()` the target `li`. It already has `tabindex=0`. Scroll it into view with `block: 'nearest'`.
- Expand / collapse / toggle: `.click()` the folder's `button.file-tree-entity-button`, then keep the Tree cursor on that folder.
- `pageSize`: half the number of rows that fit in the tree's visible height, at least 1.
- Open: `.click()` the file's `li` with no modifiers. Then set `mode = 'editor'` and focus `.cm-content`.
  - Opening an image or PDF shows a preview with no Editor. In that case, just exit Tree mode.
  - Overleaf's own Enter handler would also fire, so make sure the file opens only once.

**Exiting (`tree.exit`, `Escape` or `C-A-e`):** set `mode = 'editor'` and focus `.cm-content`.

**Clicking or focusing outside:** on `focusout` from the tree, if the new focus is outside `[data-testid=file-tree]`, set `mode = 'editor'` without moving focus.

**Highlight:** use the browser's focus ring. If it's invisible or too faint, add one CSS rule, for example `[data-testid=file-tree] li[role=treeitem]:focus > .entity { outline: 2px solid; }`.

**Manual checklist:**
- [ ] `Ctrl+Alt+e` from Insert mode, then from Normal mode: the Tree cursor lands on the open file.
- [ ] `j`/`k` move and stop at the ends, `gg`/`G` jump, and `Ctrl+d`/`Ctrl+u` move half a page without a bookmark dialog or view-source.
- [ ] `l` expands a collapsed folder, then moves into it. `h` moves to the parent, then collapses it.
- [ ] Enter on a `.tex` file opens it, and you can type in the Editor right away. Enter on a folder toggles it.
- [ ] `Esc` and `Ctrl+Alt+e` return to the Editor with the same file and cursor.
- [ ] Clicking the PDF while in Tree mode ends Tree mode; `j` no longer moves the Tree cursor.
- [ ] Renaming a file (double-click a name) lets you type `j`/`k`/`h`/`l` normally.

## Outcome

**Nothing was checked on live Overleaf.** The agent had no browser. The pure functions are tested; the browser glue was only syntax-checked (`node -e "require('./overleaf-vim.user.js')"`, which skips the browser section).

**Done as planned:** `treeMove`, `treeRight`, `treeLeft` and `treeActivate` with every case from section 2, in `test/tree.test.js`.

**Deviations from the plan:**
- Added a pure `treeKey(pending, key)` → `{ name?, pending }` for the `gg` buffer, matched against `KEYMAP.tree`. A pending `g` followed by an unbound key drops the `g` and tries the key alone (`gj` runs `tree.down`). The glue clears `pending` after 1000 ms. A lone `g` is swallowed (`preventDefault`).
- The editor-scope and tree-scope handlers are **one** capturing `keydown` listener that branches on `mode`. So the `C-A-e` that runs `tree.enter` can't also run `tree.exit` on the same keypress. The tree branch runs only when `mode === 'tree'` and focus is inside `[data-testid=file-tree]`. Otherwise the editor branch runs, so a missed `focusout` can't leave the Editor keys dead.
- The Tree cursor is not stored. Each key reads the rows again and takes the cursor from `document.activeElement`, which covers "re-read the rows after every action". After an expand, collapse or toggle, the folder's `li` is focused again on the next animation frame. If React re-mounted it, the row at the same index is focused instead.
- `focusRow` also sets `mode = 'tree'`. If React re-mounts the focused `li` during a toggle and `focusout` exits Tree mode, the refocus turns it back on.
- **`tree.enter` when the open file's row isn't rendered:** it focuses row 0. Ancestors are not expanded, because a collapsed folder's children aren't in the DOM and the tree has no path to the open file. Expanding every folder would destroy the user's layout. This is marked `shortcut:` in the code.
- The focus-ring CSS rule was added without checking whether the browser's own ring is visible. It is a `<style>` element appended to `document.documentElement`.

**Open risks to check by hand:**
- **Enter double-open:** our capturing `keydown` calls `preventDefault()` on Enter. A cancelled `keydown` suppresses `keypress`, so Overleaf's `onKeyPress` on the `li` should not fire, and the file opens only once, through our `.click()`. Verify on live Overleaf (watch for two opens or a flicker). Space is unbound, so it still opens files through Overleaf's handler.
- **`Ctrl+D` / `Ctrl+U`:** Firefox normally lets a page cancel these from `keydown`. Not verified. Record here if the bookmark dialog or view-source still appears.
- **CSP `style-src`:** if Overleaf's CSP limits `style-src` to a nonce, the injected `<style>` is blocked silently. The only effect is a fainter focus ring. Overleaf's CSP was only seen for `script-src`.
- **Selectors:** the following come from the source, not the live site. `li.selected` (open file), `button.file-tree-entity-button` (folder toggle), `li > .entity` (row height for `pageSize` and the focus ring), and a plain `li.click()` opening a file.
- **Image/PDF open:** the code focuses `.cm-content` if it exists. With no Editor, focus stays where it is and `mode` is `editor`.
- `keyName` gives `C-D` for `Ctrl+Shift+d` or with Caps Lock on, so those don't match `C-d`. This is unchanged from step 01.

**Unchecked (every manual checklist item):**
- [ ] `Ctrl+Alt+e` from Insert mode, then from Normal mode: the Tree cursor lands on the open file.
- [ ] `j`/`k` move and stop at the ends, `gg`/`G` jump, and `Ctrl+d`/`Ctrl+u` move half a page without a bookmark dialog or view-source.
- [ ] `l` expands a collapsed folder, then moves into it. `h` moves to the parent, then collapses it.
- [ ] Enter on a `.tex` file opens it, and you can type in the Editor right away. Enter on a folder toggles it.
- [ ] `Esc` and `Ctrl+Alt+e` return to the Editor with the same file and cursor.
- [ ] Clicking the PDF while in Tree mode ends Tree mode; `j` no longer moves the Tree cursor.
- [ ] Renaming a file (double-click a name) lets you type `j`/`k`/`h`/`l` normally.
