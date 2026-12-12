# 07 — Review keys, rail fix, `<Space>vz`

Read `00-context.md` first.
Files: `overleaf-vim.user.js`, `test/core.test.js`, `README.md`, `docs/plan/00-context.md`.

## Goal

- `<Space>vz` toggles focus mode, like `<Space>vf` ("zen").
- Bug: with the review panel open (Overleaf's `Ctrl+J`), `C-A-e` does nothing, because the rail shows one panel at a time and the File tree isn't there. `C-A-o` has the same bug (the outline shares the File tree panel).
- `C-A-j` opens the review panel. Unlike `Ctrl+J` it never closes it.
- `C-A-a` / `C-A-r` accept / reject the tracked changes in the selection. Overleaf's confirm dialog stays for the user to confirm.

Space-based visual-mode keys (`<Space>ra`) were rejected: they need the visual `<Space>` → `l` map removed.

## Facts about Overleaf (from the open-source code, not checked live)

**Rail** (`ide-react/components/rail/rail.tsx`, `rail-tab.tsx`, `context/rail-context.tsx`):
- Tabs are react-bootstrap `NavLink`s: `button.ide-rail-tab-link[data-rr-ui-event-key=<key>]`, with `.open-rail` when that panel is open. Keys include `file-tree`, `review-panel`, `chat`, `integrations`, `full-project-search`.
- Clicking the selected, open tab closes the rail panel.
- `Ctrl+J` fires `ui.toggle-review-panel`, which toggles `review-panel`.

**Editor context menu** (`source-editor/extensions/context-menu.ts`, `hooks/use-context-menu-items.tsx`):
- Right-click, or `Shift+F10` (a CodeMirror keymap entry), opens it at the selection and keeps the selection. ✅ `Shift+F10` works in Visual mode, and the menu is `.editor-context-menu-container`.
- With write permission and tracked changes inside the selection, it lists the items "Accept selected changes" and "Reject selected changes" (English locale). Each opens a confirm modal ("Accept N selected changes?").
- `Escape` on its `.dropdown-menu` closes it.

The older review tooltip (`.review-tooltip-menu`, `review-panel/components/review-tooltip-menu.tsx`) is gone on live Overleaf. Version 0.4.0 used it, so `C-A-a`/`C-A-r` did nothing.

## Manual checklist

- [ ] `<Space>vz` toggles focus mode.
- [ ] With the review panel open, `C-A-e` switches the rail to the File tree and enters Tree mode on the open file.
- [ ] Same for `C-A-o` (outline).
- [ ] `C-A-e` with the File tree already open doesn't close it.
- [ ] `C-A-j` opens the review panel; pressing it again leaves it open. From Tree mode it also returns focus to the Editor.
- [ ] In Visual mode over a tracked change, `C-A-a` opens the accept dialog, `C-A-r` the reject dialog. Confirming works and focus returns to the Editor.
- [ ] Over a selection with no tracked changes, `C-A-a` warns in the console.

## Outcome

**Nothing was checked on live Overleaf.** The agent had no browser; every checklist item is unchecked.

- Keymap test updated first (red), then `KEYMAP`, README and 00 (green). `@version` is now 0.4.0.
- `openRail(key)` clicks the rail tab only if it lacks `.open-rail`. `tree.enter` and `outline.enter` call it, and `tree.enter` now waits (`waitFor`) for a visible first row.
- `review.accept` / `review.reject` (0.4.1) send a synthetic `Shift+F10` keydown to the visible `.cm-content` and wait up to 1 s for the context menu. They click the item whose text is exactly the label, then reuse `refocusAfterPalette` so focus returns to the Editor once the dialog closes. If the item is missing, they send `Escape` to the menu and warn.
- Labels are matched in English only.

**Open risks:**
- Whether CodeMirror acts on a synthetic `Shift+F10` (a real one works). If it doesn't, dispatch a `contextmenu` MouseEvent at a point inside the selection instead.
- Whether the rail tab really carries `data-rr-ui-event-key`.
