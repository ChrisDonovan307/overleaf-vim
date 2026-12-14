# 08 — PDF zoom and focus, sidebar resizing, `VIMRC`

Read `00-context.md` first, then `06-outline-pdf.md`.
Files: `overleaf-vim.user.js`, `test/*.test.js`, `README.md`, `docs/plan/00-context.md` (Keymap).

## Goal

- The PDF zooms with `+`/`-`, `zi`/`zo` and `C-=`/`C--`, and never zooms the browser page. Firefox zooms per site, so browser zoom in the PDF tab also zoomed the editor tab.
- The PDF tab (`/detached`) focuses the viewer when it loads, so you don't have to click or tab into it first.
- In Tree and Outline mode, `C-A-S-j`/`C-A-S-k` move the split between the File tree and the outline, and `C-A-[`/`]` resize the sidebar. Outside those modes `C-A-[`/`]` still move the Divider.
- A `VIMRC` string near the top of the script holds the user's vim mappings in vimrc syntax. Default: `imap kj <Esc>`.

## Facts about Overleaf (from the open-source code, not checked live)

- **Zoom** (`pdf-preview/components/pdf-js-viewer.tsx`): a React `onKeyDown` on the outer viewer div handles `Ctrl`/`Meta` + `+`/`=` (zoom in), `-` (zoom out), `0` and `9`, then focuses the viewer container.
- **File tree/outline split** (`file-tree/components/file-tree-outline-panel.tsx`): a vertical react-resizable-panels group. The handle sits between `#ide-redesign-file-tree` and `#ide-redesign-file-outline`. It's disabled when the outline can't show.
- **Sidebar width** (`ide-react/components/rail/rail-panel.tsx`, `rail-resize-handle.tsx`): the panel is `#ide-redesign-sidebar-panel-<tab>`. The `RailResizeHandle` follows it and gets `.hidden` while the review panel is open or in focus mode.

## Design

- `pdf.zoomIn`/`pdf.zoomOut` dispatch a synthetic `Ctrl+=`/`Ctrl+-` keydown on the viewer, so Overleaf does the zoom and saves the scale.
- The page keydown listener now ignores untrusted events, so the synthetic zoom key can't trigger itself. Nothing relied on our listener handling our own synthetic keys.
- `moveDivider` became `moveHandle(nextTo, key)`. The predicates `pdfDivider`, `outlineSplit` and `sidebarEdge` find the handle by the panel next to it.
- `parseVimrc(text)` (pure, tested) returns `{ fn: 'map'|'noremap', lhs, rhs, context }` per line, or `{ error }`. These are applied with `Vim.map`/`Vim.noremap` in the existing `UNSTABLE_editor:extensions` hook.

## Manual checklist

- [ ] Split view, PDF focused: `+`, `zi`, `C-=` zoom in; `-`, `zo`, `C--` zoom out. The browser page doesn't zoom.
- [ ] PDF tab: right after opening, `j`/`k` scroll and `+` zooms without clicking. The editor tab's zoom doesn't change.
- [ ] Tree mode: `C-A-S-j` makes the File tree taller, `C-A-S-k` shorter. `C-A-[`/`]` make the sidebar narrower/wider. Focus stays on the row.
- [ ] Outline mode: the same keys work.
- [ ] Editor: `C-A-[`/`]` still move the Divider.
- [ ] Insert mode: typing `kj` quickly leaves Insert mode. Typing `k` alone still inserts `k`.

## Outcome

**Nothing was checked on live Overleaf.** The pure parts are tested (`parseVimrc`, Keymap, `zi`/`zo` through `seqKey`). Every manual checklist item is unchecked. `@version` is 0.5.0.

**Deviations from the first plan:**
- The split uses `C-A-S-j`/`C-A-S-k` (the user's choice), so `C-A-j` (`review.enter`) keeps working in Tree mode.
- `C-+` is bound too, because `Ctrl+Shift+=` reports `+`.
- The PDF tab gets focused once the viewer is visible, polling for up to 15 s, unless focus is already in a text field. Why the keys didn't work there before is still unknown: `focusLost()` should have covered it. Record what `document.activeElement` is on load.

**Open risks:**
- Whether `data-panel-resize-handle-enabled` is `"true"` on the rail handle and the split handle. Whether the rail handle's previous sibling really is the sidebar panel.
- Whether React's root listener accepts a content-mode synthetic `KeyboardEvent` for zoom (the Palette toggle already relies on the same thing on `window`).
- Whether Overleaf's codemirror-vim fork supports insert-mode `map` and `noremap`.

## Follow-up (0.6.0)

Changes requested after 0.5.0:
- PDF zoom in is `=` (not `+`). `C-+` stays, because `Ctrl+Shift+=` reports `+`.
- `C-A-e` in Tree mode and `C-A-o` in Outline mode are now `sidebar.close`. It returns focus to the Editor and clicks the open rail tab, which collapses the whole rail, like Overleaf's `Ctrl+J`. The first press still opens the panel and focuses it.
- Bug fix: `C-A-o` from Tree mode did nothing, because the `tree` scope doesn't fall through to `editor`. It's now bound to `outline.enter` there. `C-A-e` from Outline mode already fell through to `tree.enter`.
- `<Space>s…` opens a rail panel: `se` File tree, `sf` project search, `si` integrations, `sr` review, `sc` chat. Search and chat then focus the first visible `input`/`textarea` in `.ide-rail-tab-content .active`. That selector is a guess from the react-bootstrap `Tab.Pane` markup.

Unchecked:
- [ ] `C-A-e` twice: tree mode, then the sidebar closes and the Editor has focus. The same for `C-A-o`.
- [ ] `C-A-o` in tree mode moves to the outline.
- [ ] `<Space>sf` opens search with the cursor in the search box. `<Space>sc` puts it in the chat box. `<Space>si` opens integrations.
- [ ] `=` zooms the PDF in.
