# 00 — Shared context for every step

Read this, `AGENTS.md`, `docs/GLOSSARY.md` and `README.md` before starting any step.
The steps are:

| Step | File | Depends on |
|---|---|---|
| 01 | `01-core-and-spike.md`: script skeleton, key handling, Keymap, Vim access spike | — |
| 02 | `02-tabs.md`: Open-file tab commands | 01 |
| 03 | `03-tree-mode.md`: Tree mode | 01 |
| 04 | `04-palette-commands.md`: Palette commands | 01 |
| 05 | `05-fixes.md`: fixes from first live use | 01–04 |
| 06 | `06-outline-pdf.md`: Outline mode, PDF keys, Divider, tab moves | 05 |
| 07 | `07-review.md`: review keys, rail fix for Tree/Outline mode, `<Space>vz` | 06 |
| 08 | `08-zoom-sidebar-vimrc.md`: PDF zoom and focus, sidebar resizing, `VIMRC` | 07 |
| 09 | `09-pdf-focus-project-list.md`: PDF download and PDF-only focus, project list keys, top-of-script tables | 08 |

Steps 02–04 are independent features, but they all edit `overleaf-vim.user.js`. Run them one after another (in any order), not in parallel.

## Goal

Overleaf with vim keybindings has no keyboard way to switch files, move through the File tree, or bind Palette commands to keys. overleaf-vim is a Violentmonkey userscript on Firefox that adds those. The user keeps Vimium off on Overleaf. Later, overleaf-vim may take over some Vimium jobs, which is why every action is a named Command bound through one Keymap.

## Decisions (settled with the user, do not re-open)

- Delivery: **one userscript file**, `overleaf-vim.user.js`, run by Violentmonkey on Firefox. No build step, no dependencies, no `package.json` unless it's needed for `node --test`.
- It applies to `https://www.overleaf.com/project/*` and the project list at `https://www.overleaf.com/project` (a second `@match` line, because `/project/*` does not cover `/project` itself).
- Every action is a named **Command** in `COMMANDS`, and keys bind to it only through `KEYMAP`.
- **TDD.** Logic lives in pure functions over plain data, tested with `node --test` (Node 24). DOM glue stays thin and is checked by hand against the manual checklist in each step.
- `editor`-scope keys apply anywhere except text fields and dialogs, so they also work on image and other non-text tabs (changed in step 05; originally "only while focus is in the Editor"). Tree-mode keys apply while Tree mode is active.
- `Ctrl+Alt+…` keys work in Normal **and** Insert mode. `gt`/`gT` and Leader sequences work in **Normal mode only**, and also on tabs with no Editor (images, linked files), where the page listener runs the `normal` keymap itself.
- Nothing wraps, **except `gt`/`gT`**, which wrap like vim.
- No which-key popup. No custom file picker (Overleaf's Palette on `Ctrl+Alt+P` does that job).
- Palette commands run by **driving the Palette**: open it, type `>` plus the exact label, then click the row whose title is exactly that label. If no row matches, log `console.warn` and do nothing.
- Fallback if the vim API is unreachable: detect Normal mode from the DOM (step 01 decides).

## The Keymap (source of truth; README mirrors it)

`editor` scope: anywhere except dialogs and text fields (`C-1` and `C-2` work in text fields too), any vim mode.

| Key | Command |
|---|---|
| `C-A-h` / `C-A-l` | `tab.prev` / `tab.next` (stop at the ends) |
| `C-A-1` … `C-A-8` | `tab.1` … `tab.8` (a tab past the end does nothing) |
| `C-A-9` | `tab.last` |
| `C-A-S-h` / `C-A-S-l` | `tab.moveLeft` / `tab.moveRight` (stop at the ends) |
| `C-A-e` | `tree.enter` |
| `C-A-o` | `outline.enter` |
| `C-A-BracketLeft` / `C-A-BracketRight` | `divider.left` / `divider.right`: Editor narrower / wider (`Ctrl+Alt+[` / `]`; `keyName` reads `code`) |
| `C-A-v` | `palette.pdfTab` |
| `C-A-j` | `review.enter`: open or close the review panel in the rail, like `Ctrl+J` |
| `C-A-a` / `C-A-r` | `review.accept` / `review.reject`: click the selection's review tooltip button; Overleaf's confirm dialog stays for the user |
| `C-1` | `editor.focus`: put focus back in the Editor |
| `C-2` | `pdf.enter`: focus the PDF viewer |

`normal` scope: Editor focused, vim Normal mode. Vim key notation.

| Keys | Command | Palette label |
|---|---|---|
| `gt` / `gT` | `tab.nextWrap` / `tab.prevWrap` | — |
| `<Space>fn` | `palette.newFile` | `File: New file` |
| `<Space>fd` | `palette.newFolder` | `File: New folder` |
| `<Space>fu` | `palette.uploadFile` | `File: Upload file` |
| `<Space>vs` | `palette.splitView` | `View: Split view` |
| `<Space>ve` | `palette.editorOnly` | `View: Editor only` |
| `<Space>vp` | `palette.pdfOnly` | `View: PDF only` |
| `<Space>vt` | `palette.pdfTab` | `View: PDF in different tab` |
| `<Space>vf`, `<Space>vz` | `palette.focusMode` | `View: Toggle focus mode` |
| `<Space>vP` | `palette.presentation` | `Presentation mode` |
| `<Space>,` | `palette.settings` | `Open settings` |
| `<Space>wc` | `palette.wordCount` | `Word count` |
| `<Space>ww` | `palette.closeTab` | `Close tab` |
| `<Space>wo` | `palette.closeOtherTabs` | `Close other tabs` |
| `<Space>vr` | `pdf.enter`: focus the PDF viewer | — |
| `<Space>pd` | `pdf.download`: click Overleaf's Download PDF button | — |
| `<Space>vl` | `editor.focus` | — |
| `<Space>se` / `<Space>sr` | `tree.enter` / `review.enter` | — |
| `<Space>sf` / `<Space>si` / `<Space>sc` | `rail.search` / `rail.integrations` / `rail.chat`: open that rail panel, focus its first text field | — |
| `<Space>hh` | `palette.history` | `Show version history` |
| `<Space>cr` | `palette.recompileFromScratch` | `Recompile from scratch` |
| `<Space>cx` | `palette.stopCompile` | `Stop compilation` |
| `<Space>jp` | `palette.syncToPdf` | `Go to code location in PDF` |
| `<Space>jc` | `palette.syncToCode` | `Go to PDF location in code` |
| `<Space>ac` | `palette.addComment` | `Add comment` |
| `<Space>im` | `palette.inlineMath` | `Insert: Inline math` |
| `<Space>iM` | `palette.displayMath` | `Insert: Display math` |
| `<Space>it` | `palette.table` | `Insert: Table` |
| `<Space>ic` | `palette.citation` | `Insert: Citation` |
| `<Space>il` | `palette.link` | `Insert: Link` |
| `<Space>ir` | `palette.crossReference` | `Insert: Cross reference` |
| `<Space>if` | `palette.figure` | `Insert: Figure from your computer` |

`tree` scope: Tree mode active.

| Key | Command |
|---|---|
| `j` / `k` | `tree.down` / `tree.up` (stop at the ends) |
| `gg` / `G` | `tree.top` / `tree.bottom` |
| `C-d` / `C-u` | `tree.halfPageDown` / `tree.halfPageUp` |
| `l` | `tree.right`: expand a collapsed folder, else move to the first child of an expanded folder, else nothing |
| `h` | `tree.left`: collapse an expanded folder, else move to the parent folder |
| `Enter` | `tree.activate`: on a file, open it and return to the Editor; on a folder, toggle it |
| `Escape`, `C-1` | `tree.exit`: back to the Editor, open nothing |
| `C-A-e` | `sidebar.close`: back to the Editor and collapse the rail (toggle, like `Ctrl+J`) |
| `C-A-o` | `outline.enter` |
| `C-2` | `pdf.enter` |
| `C-A-j` | `review.enter` |
| `C-A-S-j` / `C-A-S-k` | `sidebar.splitDown` / `sidebar.splitUp`: move the File tree/outline split |
| `C-A-BracketLeft` / `C-A-BracketRight` | `sidebar.narrower` / `sidebar.wider`: resize the rail panel |

Clicking outside the File tree also exits Tree mode.

`outline` scope: Outline mode active. Same as `tree`, but `C-A-o` is `sidebar.close` (`C-A-e` falls through to `tree.enter`), and keys bound nowhere here fall through to `editor`.

| Key | Command |
|---|---|
| `j` / `k` | `outline.down` / `outline.up` (stop at the ends) |
| `gg` / `G` | `outline.top` / `outline.bottom` |
| `C-d` / `C-u` | `outline.halfPageDown` / `outline.halfPageUp` |
| `l` | `outline.right`: expand a collapsed heading, else move to its first child |
| `h` | `outline.left`: collapse an expanded heading, else move to its parent |
| `Enter` | `outline.activate`: jump the Editor to the heading and return to the Editor (never toggles) |
| `Escape`, `C-1` | `outline.exit` |
| `C-A-o` | `sidebar.close` |
| `C-A-S-j` / `C-A-S-k`, `C-A-BracketLeft` / `C-A-BracketRight` | same as in `tree` |

`projects` scope: on the project list (`/project`) only. Keys work anywhere except text fields and dialogs; nothing falls through to `editor`.

| Key | Command |
|---|---|
| `j` / `k` | `projects.down` / `projects.up` (with nothing focused, `j` goes to the first row and `k` to the last) |
| `gg` / `G` | `projects.top` / `projects.bottom` |
| `C-d` / `C-u` | `projects.halfPageDown` / `projects.halfPageUp` |
| `L`, `<Space>pm` | `projects.loadMore`: click Overleaf's Load more button, then focus the first newly loaded project |
| `gi` | `projects.search`: focus the search field, selecting the old query |
| `Tab` | `projects.toggle`: search field → first project → Load more button → search field; native elsewhere |
| `<Space>pn` | `projects.new`: open Overleaf's New project menu |

`pdf` scope: focus inside `.pdfjs-viewer-inner` (split view, PDF-only view, or the PDF tab `/detached`), or the PDF tab with focus lost. Never in text fields. It also binds every `normal` `<Space>` key, with its own bindings winning (`<Space>vl` is `pdf.exit`), so Leader keys work from the PDF. Unbound keys fall through to `editor`.

| Key | Command |
|---|---|
| `j` / `k`, `h` / `l` | `pdf.down` / `pdf.up`, `pdf.left` / `pdf.right` (60 px step) |
| `C-d` / `C-u` | `pdf.halfPageDown` / `pdf.halfPageUp` |
| `C-f` / `C-b` | `pdf.pageDown` / `pdf.pageUp` |
| `gg` / `G` | `pdf.top` / `pdf.bottom` |
| `=`, `zi`, `C-=`, `C-+` / `-`, `zo`, `C--` | `pdf.zoomIn` / `pdf.zoomOut`: send Overleaf's own `Ctrl+=` / `Ctrl+-` to the viewer, so browser zoom never fires |
| `<Space>vl`, `Escape`, `C-1` | `pdf.exit`: focus the Editor (nothing in the PDF tab) |
| every `normal` `<Space>…` key | same as in `normal` (e.g. `<Space>vs` → `palette.splitView`), except where bound above |

## Facts about Overleaf (from the open-source code at `github.com/overleaf/overleaf`, `services/web/frontend/js/features/`)

Read in the source, not yet checked on live overleaf.com unless marked ✅.

**Third-party editor hook** (`source-editor/extensions/third-party-extensions.ts`):
```ts
window.dispatchEvent(new CustomEvent('UNSTABLE_editor:extensions', {
  detail: { CodeMirror, CodeMirrorVim, extensions },
}))
```
- `CodeMirrorVim` = `{ CodeMirror, Vim, getCM }` from `@replit/codemirror-vim`. `Vim` has `map`, `defineAction`, `mapCommand`, `defineEx`, and so on. Its state is global, so maps apply to every editor instance.
- The event fires each time the editor is created, and again whenever `window` receives `editor:extension-loaded`. If the listener is added late, run `window.dispatchEvent(new Event('editor:extension-loaded'))`.
- There is no `window.Vim`. The API is labelled "unsupported, subject to change".

**CSP on overleaf.com**: `script-src 'nonce-…' 'unsafe-inline' 'strict-dynamic' https:`. Because there is a nonce, injected inline `<script>` tags are blocked. Violentmonkey's `@inject-into page` may therefore fail. `@inject-into auto` falls back to content mode, where page objects are Xray-wrapped (`unsafeWindow`, `wrappedJSObject`), and callbacks passed into the page may need `exportFunction`. Step 01 settles this.

**Editor focus**: CodeMirror 6 renders `.cm-editor > .cm-scroller > .cm-content[contenteditable]`. "Editor focused" means `document.activeElement?.closest('.cm-editor')`. To return to the Editor, call `.focus()` on `.cm-content`; CodeMirror keeps the selection. ✅ On a non-doc tab (image), focus doesn't fall to `body`: overleaf.com parks it in `<textarea aria-label="Invisible element to manage focus and prevent unintended behavior" tabindex="-1" style="position: absolute; left: -9999px">`. overleaf-vim treats focus on any off-screen element as lost, the same as `body` (added in step 05).

**Vim mode in the DOM** (fallback only, unverified): Normal mode draws a block cursor (`.cm-fat-cursor`). Insert mode shows `-- INSERT --` in the vim panel (`.cm-vim-panel`).

**Open-file tabs** (`source-editor/components/tabs/`, behind the project setting `editorTabs`; ✅ the user sees them):
- Row: `div.editor-tabs-row[role=tablist]`.
- Tab: `div.editor-file-tab[role=tab][data-tab-id][aria-selected]`. The active tab also has `.tab-selected`.
- A click on the tab opens it.

**File tree** (`file-tree/components/`):
- Root: `div.file-tree[data-testid=file-tree]` > … > `ul[role=tree][data-testid=file-tree-list-root]`.
- File: `li[role=treeitem][aria-label=<name>][tabindex=0]` > `div.entity[data-file-id][data-file-type=doc|file]`.
- Folder: `li[role=treeitem][aria-expanded][aria-label]`, with **no tabindex**, so it can't take focus until one is added. Its children render in a `ul[role=tree]` that is the folder `li`'s next **sibling**, not inside it, and **only while expanded**. Depth is the number of `ul[role=tree]` ancestors below the root list. Clicking `button.file-tree-entity-button` inside the folder toggles it. (Corrected in step 05 from `file-tree-folder.tsx`.)
- A click on a file's `li` opens it. Ctrl/Shift-click multi-selects, so never send modifiers.
- The `li` already opens on Enter or Space through `onKeyPress`.
- The open file's `li` has `.selected` and `aria-selected="true"`.
- There is no arrow-key navigation built in.

**Palette** (`command-palette/`, behind the feature flag `command-palette`; ✅ the user opens it with `Ctrl+Alt+P`):
- It opens from a `keydown` listener on `window` that checks `ctrlKey && key === 'p'` and ignores Alt. ✅ Plain `Ctrl+P` does not reach it while the vim Editor has focus, because the Editor takes the key first. Dispatching a synthetic `keydown` straight on `window` should bypass the Editor.
- Modal: `.command-palette`. Input: `.command-palette-input input[type=text]`.
- Rows: `li.command-palette-result`; the highlighted one also has `.command-palette-result-selected`. Inside each: `button[role=menuitem] > div.command-palette-result-title`. A command row's title text is exactly its label; file rows add a `span.command-palette-result-description`.
- A `>` prefix limits results to commands. Matching is MiniSearch with prefix and fuzzy matching, so the top row may not be the exact label, which is why we match exactly. The query is debounced by 25 ms.
- Clicking a row's button runs the command and closes the Palette.
- A command appears only when its own conditions hold (for example, `Close tab` needs an open tab, and file commands need write access).

**File outline, PDF viewer, Divider, tab drop**: see the facts in `06-outline-pdf.md` (from the source, not checked live).

## Script layout (created in step 01)

```
overleaf-vim.user.js   // ==UserScript== header, then:
                    //   pure section: keyName, KEYMAP, PALETTE, tabTarget, tree*, seqKey, pdfScroll, findExactRow …
                    //   browser section: COMMANDS, listeners, vim hookup (runs only in a browser)
                    //   `if (typeof module === 'object') module.exports = { …pure exports }`
test/*.test.js      // node --test, require('../overleaf-vim.user.js')
```
The browser section must not run under Node: guard it with `typeof window !== 'undefined'`.
