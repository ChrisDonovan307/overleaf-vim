# 06 — Outline mode, PDF keys, Divider and tab moves

Read `00-context.md` first, then the Outcomes of `03-tree-mode.md` and `05-fixes.md`.
Files: `overleaf-vim.user.js`, `test/*.test.js`, `README.md`, `docs/plan/00-context.md` (Keymap and facts).
Commit when done.

## Goal

- `Ctrl+Alt+o` starts **Outline mode**: the same vim keys as Tree mode, but they drive the File outline.
- `<Space>vr` focuses the **PDF viewer** and `<Space>vl` returns to the Editor. While the PDF viewer has focus, vim keys scroll it.
- The PDF keys also work in the separate PDF tab ("PDF in different tab"), so the user can turn Vimium off for all of overleaf.com.
- `Ctrl+Alt+[` / `Ctrl+Alt+]` move the **Divider** between the Editor and the PDF.
- `Ctrl+Alt+Shift+h` / `l` move the active Open-file tab one place left or right.
- Close-tab commands move from `Ctrl+Alt` keys to the Leader, because closing by accident is too easy.

## Keymap changes (update 00 and README in the same commit)

`editor` scope:

| Key | Command | Change |
|---|---|---|
| `C-A-o` | `outline.enter` | was `palette.closeOtherTabs` |
| `C-A-w` | — | removed (now `<Space>ww`) |
| `C-A-[` / `C-A-]` | `divider.left` / `divider.right`: Editor narrower / wider | new |
| `C-A-S-h` / `C-A-S-l` | `tab.moveLeft` / `tab.moveRight` (stop at the ends) | new |

`keyName` reads `code` for `Ctrl+Alt` keys, so `[` and `]` arrive as `C-A-BracketLeft` and `C-A-BracketRight`. Key them that way in `KEYMAP`, and write them as `C-A-[` / `C-A-]` in the README if the Keymap test allows it; otherwise use the `code` names in both.

`normal` scope:

| Keys | Command | Change |
|---|---|---|
| `<Space>ww` | `palette.closeTab` | was `C-A-w` |
| `<Space>wo` | `palette.closeOtherTabs` | was `C-A-o` |
| `<Space>vr` | `pdf.enter` ("view right") | new |
| `<Space>vl` | `editor.focus` ("view left") | new |

`<Space>wc` (word count) stays. `ww`, `wo` and `wc` are all complete three-key sequences, so they don't clash.

`outline` scope (Outline mode active):

| Key | Command |
|---|---|
| `j` / `k` | `outline.down` / `outline.up` (stop at the ends) |
| `gg` / `G` | `outline.top` / `outline.bottom` |
| `C-d` / `C-u` | `outline.halfPageDown` / `outline.halfPageUp` |
| `l` | `outline.right`: expand a collapsed heading, else move to its first child |
| `h` | `outline.left`: collapse an expanded heading, else move to its parent |
| `Enter` | `outline.activate`: jump the Editor to the heading's line and return to the Editor (never toggles) |
| `Escape`, `C-A-o`, `C-1` | `outline.exit`: back to the Editor, jump nowhere |

`pdf` scope (focus in the PDF viewer, or the PDF tab with focus lost):

| Key | Command |
|---|---|
| `j` / `k` | `pdf.down` / `pdf.up` (a fixed step, about 3 text lines) |
| `h` / `l` | `pdf.left` / `pdf.right` (same step, for zoomed pages) |
| `C-d` / `C-u` | `pdf.halfPageDown` / `pdf.halfPageUp` |
| `C-f` / `C-b` | `pdf.pageDown` / `pdf.pageUp` |
| `gg` / `G` | `pdf.top` / `pdf.bottom` |
| `<Space>vl`, `Escape`, `C-1` | `pdf.exit`: focus the Editor (does nothing in the PDF tab) |

In the `outline` and `pdf` scopes, a key with no binding there falls through to the `editor` scope. So `C-A-h`/`l`, `C-A-e` and `C-A-o` still work from the PDF viewer.

## Facts about Overleaf (from the open-source code, not checked live)

**File outline** (`features/outline/components/`):
- Pane: `.outline-pane`, with `.outline-pane-disabled` when the open file isn't `.tex`. Header toggle: `.outline-header button`. The rows render inside `.outline-body` only while the outline is open.
- Rows: `ul.outline-item-list-root li.outline-item[role=treeitem][aria-label=<title>]`. A heading with children has `aria-expanded`; one without children has no `aria-expanded`.
- **Unlike the File tree, children are nested inside the `li`**: `li > div.outline-item-row` and `li > ul.outline-item-list[role=group]`. A collapsed heading's children aren't rendered. Depth = the number of `li.outline-item` ancestors.
- Expand/collapse: `button.outline-item-expand-collapse-btn` in the row. Jump: `button.outline-item-link`. A click jumps to the line, and a double click (`detail === 2`) also syncs the PDF. A plain `.click()` has `detail` 0, so it jumps only.
- The heading at the Editor cursor has `aria-current="true"`.
- The `li` has no tabindex.

**PDF viewer** (`pdf-preview/components/pdf-js-viewer.tsx`):
- `div.pdfjs-viewer.pdfjs-viewer-outer[tabindex=-1]` > `div.pdfjs-viewer-inner[tabindex=0][data-testid=pdfjs-viewer-inner]`. The inner div is the scroll container.
- The outer div also holds the viewer toolbar, including the page-number `input`. The PDF keys must not fire there.
- Overleaf already handles `Ctrl+=` / `Ctrl+-` / `Ctrl+0` / `Ctrl+9` (zoom) on the outer div.

**PDF tab**: "PDF in different tab" opens `/project/:id/detached` (`app/src/router.mjs`). The existing `@match` already covers it. It renders the same viewer and has no Editor.

**Divider** (`ide-react/components/layout/main-layout.tsx`, `resize/horizontal-resize-handle.tsx`):
- It's a react-resizable-panels `PanelResizeHandle`: `[data-panel-resize-handle-id][role=separator]`. It sits between `#ide-redesign-editor-panel` and `#ide-redesign-pdf-panel`.
- The library moves it on ArrowLeft/ArrowRight `keydown` (default step 10%) through a native listener, so a synthetic event should work.
- It's disabled unless the layout is side by side (split view).
- These are the new-layout (`ide-redesign-*`) ids. If live Overleaf still uses the old layout, find the handle there and record it in the Outcome.

**Tab moves** (`source-editor/components/tabs/tab.tsx`, `ide-react/context/tabs-context.tsx`):
- There is no move-tab command; tabs reorder only by drag and drop.
- Each tab's React `onDrop` reads `e.dataTransfer.getData('text/x.tab-id')` (`TAB_TRANSFER_TYPE`). It calls `moveTab(draggedId, targetId, side)`, where `side` is `'right'` if `clientX` is past the target's middle, else `'left'`.
- The handler doesn't check `isTrusted` and doesn't need a `dragstart`.

## TDD: pure functions (write each test first)

- **`seqKey(scope, pending, key)`** replaces `treeKey`, so the `gg` buffer works for the `tree`, `outline` and `pdf` scopes. Map the key `' '` to `<Space>` so `<Space>vl` matches in the `pdf` scope. Prefix detection must allow `<Space>…` as well as `gg`. Keep every `treeKey` test passing (rename the calls), and add:
  - `pdf`: `' '`, `'v'`, `'l'` → `pdf.exit`.
  - `pdf`: `' '`, `'x'` → nothing pending.
  - `outline`: `g`, `g` → `outline.top`.
- **Outline rows** reuse `treeMove`, `treeRight` and `treeLeft` unchanged. Add one test with an outline-shaped fixture (a heading with no children has `folder: false`) to show they apply.
- **`pdfScroll(cmd, { scrollTop, clientHeight, scrollHeight, step })`** → new `scrollTop`, clamped to `[0, scrollHeight - clientHeight]`:
  - `down` / `up` = ±`step`.
  - `halfDown` / `halfUp` = ±`clientHeight / 2`.
  - `pageDown` / `pageUp` = ±(`clientHeight` − `step`), keeping a small overlap like vim.
  - `top` = 0, `bottom` = the maximum.
  - Test each command, plus clamping at both ends.
  - `h`/`l` use the same function on the `scrollLeft` / `clientWidth` / `scrollWidth` axis, so no new code is needed.
- **Tab moves** reuse `tabTarget(count, current, { step: ±1 })` for the neighbor. Add tests that it returns `null` at each end. The drop side is `step > 0 ? 'right' : 'left'`, inline in the glue.
- The Keymap/README test keeps the two in sync.

## Browser glue (checked by hand)

**Outline mode:**
- Generalise the Tree mode glue into one per-list config, `{ root, rowEls, depthOf, toggle, activate }`, for `tree` and `outline`. `mode` becomes `'editor' | 'tree' | 'outline'`. Keep the Tree mode behaviour from 03 and 05 unchanged.
- **Enter (`outline.enter`):**
  - If `.outline-pane-disabled` is present, `console.warn` and do nothing.
  - If there's no `.outline-body`, click `.outline-header button` and wait for rows (use the existing `waitFor`).
  - Focus the `li[aria-current=true]` row, else row 0.
  - Give the `li` `tabIndex = -1` before focusing, as `focusRow` already does for folders.
- **Activate:** click the row's own `button.outline-item-link` (not a descendant row's), then do the same as `toEditor` + `holdEditorFocus`.
- **Toggle:** click the row's own `button.outline-item-expand-collapse-btn`, then refocus the row on the next frame, as Tree mode does.
- **Exit:** a `focusout` outside the outline ends Outline mode, as it does for the tree. Extend the focus-ring CSS rule to `.outline-item:focus > .outline-item-row`.

**PDF keys:**
- No new `mode` value. The `pdf` scope applies when `document.activeElement` is inside `.pdfjs-viewer-inner`, **or** the path ends in `/detached` and `focusLost()`.
- Never act when the target is an `input`, `textarea` or contenteditable.
- **`pdf.enter`:** focus the visible `.pdfjs-viewer-inner` (`checkVisibility`). If there isn't one (Editor-only view), `console.warn` and do nothing.
- **`pdf.exit`:** `toEditor()`. In the PDF tab there is no Editor, so nothing happens.
- **Scroll:** set `scrollTop`/`scrollLeft` from `pdfScroll`, with no smooth scrolling. Use a fixed `step` of 60 px for now and mark it `shortcut:`.
- Handled keys get `preventDefault()` + `stopImmediatePropagation()`. This also stops Firefox's `Ctrl+F` (find), `Ctrl+B` (bookmarks sidebar), `Ctrl+D` and `Ctrl+U`. Record any that can't be stopped.
- Clicking the PDF with the mouse also enables the keys. That's intended.

**Divider:**
- Find the `[data-panel-resize-handle-id]` whose next element sibling is `#ide-redesign-pdf-panel`.
- Dispatch a `keydown` with `key: 'ArrowLeft'` or `'ArrowRight'` (`bubbles: true`) on it.
- Our own capturing listener sees that event too. Arrow keys aren't bound in the `editor` scope, so it passes through.
- Don't move focus. If there's no handle, or it's disabled (`data-panel-resize-handle-enabled` is not `"true"`, to check live), do nothing.

**Tab moves (`tab.moveLeft` / `tab.moveRight`):**
- Find the selected tab and its neighbor with `tabTarget`. At an end, do nothing.
- Build a `DataTransfer` and `setData('text/x.tab-id', selected.dataset.tabId)`.
- Dispatch `new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer, clientX })` on the neighbor. Set `clientX` 1 px inside its right edge to move right, or its left edge to move left.
- In content mode, build the `DataTransfer` and `DragEvent` from `pageWindow`, so React in the page can read them through Xrays.
- Focus stays where it was.
- **Fallback** if Firefox drops the `dataTransfer`: dispatch `dragstart` on the selected tab and reuse the `DataTransfer` the page fills in, then `drop`. Record which one worked.

**Vimium:** after this step, the user turns Vimium off for all of `overleaf.com`. Note in the README that the PDF tab gets only scroll keys. For browser tabs and history, use Firefox's own keys: `Ctrl+PgUp`/`PgDn`, `Ctrl+W`, `Alt+←`. There is no replacement for link hints.

## Manual checklist

Outline:
- [ ] `C-A-o` from Insert mode, then from Normal mode: the cursor lands on the current heading. If the outline was closed, it opens.
- [ ] `j`/`k` stop at the ends, `gg`/`G` jump, `C-d`/`C-u` move half a page.
- [ ] `l` expands a collapsed heading, then moves in. `h` moves to the parent, then collapses.
- [ ] `Enter` jumps the Editor to that heading and you can type at once. The PDF doesn't sync.
- [ ] `Esc`, `C-A-o` and `C-1` return to the Editor with the cursor unchanged.
- [ ] `C-A-o` on a `.bib` file warns and does nothing.

PDF in split view:
- [ ] `<Space>vr` focuses the PDF. `j`/`k`/`h`/`l`/`C-d`/`C-u`/`C-f`/`C-b`/`gg`/`G` scroll. No find bar, bookmarks sidebar or view-source appears.
- [ ] `<Space>vl`, `Esc` and `C-1` return to the Editor with the cursor unchanged.
- [ ] `C-A-h`/`l` switch Open-file tabs from the PDF.
- [ ] The page-number box in the PDF toolbar takes typed `j`/`k`/digits normally.
- [ ] `<Space>vr` in Editor-only view does nothing.

PDF tab (Vimium off):
- [ ] Right after the tab opens, the scroll keys work without clicking first.
- [ ] After clicking the toolbar and then the page, the keys still work.

Divider:
- [ ] In split view, `C-A-[` narrows the Editor and `C-A-]` widens it. Focus doesn't move.
- [ ] In Editor-only and PDF-only views, nothing happens.

Tabs:
- [ ] With 3 tabs and the middle one active, `C-A-S-l` moves it to the end and `C-A-S-h` moves it back. The active tab and Editor focus don't change.
- [ ] At either end, the outward move does nothing.
- [ ] It works from an image tab and from Insert mode.
- [ ] `<Space>ww` closes the tab and `<Space>wo` closes the others. `C-A-w` does nothing now.

## Outcome

**Nothing was checked on live Overleaf.** The agent had no browser. Pure functions are tested. The browser section was only run against a stub DOM, to check that every Command name in `KEYMAP` has an implementation. Every manual checklist item above is unchecked.

**Done as planned:** `seqKey` (replaces `treeKey`), `pdfScroll`, the outline fixture test, the `tabTarget` end tests, and the Keymap in `KEYMAP`, 00 and README. `@version` is now 0.3.0.

**Deviations and details:**
- The README test needs the exact `KEYMAP` key in backticks, so the Divider keys are written `C-A-BracketLeft` / `C-A-BracketRight` in both places. The README adds `Ctrl+Alt+[` / `]` in brackets.
- `seqKey` buffers a sequence only while it looks like `gg` or `<Space>…` (`/^(<Space>)?[a-z]*$/`), so `E`, `C` and `<` never wait. A pending sequence followed by an unbound key drops the buffer and tries the key alone, as `treeKey` did. So `<Space>` then `Escape` runs `pdf.exit`.
- Fall-through to the `editor` scope applies to `outline` and `pdf` only. Tree mode is unchanged: `C-A-o` does nothing there.
- The list config is `{ root, row, rowEls, depthOf, toggle, activate }`. `row` is the selector used to find the Tree cursor and to tell if focus is on a row.
- The PDF scroll uses `scrollTo({ behavior: 'instant' })`, so a CSS `scroll-behavior: smooth` can't animate it. `pdf.enter` cancels a pending Editor focus hold.
- The non-editor scopes now skip contenteditable targets as well as `input`/`textarea`. This applies to Tree mode too.
- **Tab moves:** only the primary path is implemented, a `drop` built from `pageWindow.DataTransfer`/`DragEvent`. The `dragstart` fallback is **not** written, because nobody could test which one works. If tabs don't move live, add it.
- The 06 Overleaf facts aren't copied into 00. 00 points to this file instead.

**Open risks to check by hand:**
- Every selector in "Facts about Overleaf" above, especially `data-panel-resize-handle-enabled`, the `ide-redesign-pdf-panel` id (old layout?), and `:scope > .outline-item-row` for the row's own buttons.
- Whether Firefox lets the page cancel `Ctrl+F`/`Ctrl+B`/`Ctrl+D`/`Ctrl+U` in the PDF.
- In content mode, whether `new pageWindow.DragEvent(…)` accepts a dictionary built in the content scope. If it throws, wrap the dictionary in `cloneInto(…, { wrapReflectors: true })`.
