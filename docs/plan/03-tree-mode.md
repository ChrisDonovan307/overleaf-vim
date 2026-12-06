# 03 — Tree mode

Read `00-context.md` and the Outcome of `01-core-and-spike.md` first.
Files: `underleaf.user.js`, `test/tree.test.js`.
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

_(filled in by the implementing agent)_
