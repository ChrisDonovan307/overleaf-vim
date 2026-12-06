# 02 — Open-file tab Commands

Read `00-context.md` and the Outcome of `01-core-and-spike.md` first.
Files: `overleaf-vim.user.js`, `test/tabs.test.js`.
Commit when done.

## Goal

Replace the stubs for `tab.prev`, `tab.next`, `tab.nextWrap`, `tab.prevWrap`, `tab.1`…`tab.8` and `tab.last` with Commands that switch Open-file tabs.

## 1. TDD: `tabTarget(count, current, action)` → target index or `null`

`count` is the number of tabs and `current` is the active index (`-1` if none). `action` is one of:
- `{ step: ±1 }`: stop at the ends
- `{ step: ±1, wrap: true }`
- `{ nth: n }` with `n` from 1 to 8
- `{ last: true }`

Write these tests first:
- step +1 from the last tab → `null` (stay). Step −1 from 0 → `null`.
- wrap +1 from the last → `0`. Wrap −1 from 0 → `count-1`.
- `nth: 3` with `count` 2 → `null`. `nth: 1` → `0`.
- `last` → `count-1`.
- `count` 0 → `null` for every action.
- `current` −1 with step +1 → `0` (pick the first tab when none is active).
- A target equal to `current` → `null` (nothing to do).

## 2. Browser glue (manual check)

- Read the tabs with `document.querySelectorAll('.editor-tabs-row [role=tab]')`. The active tab is the one with `aria-selected="true"`.
- Activate a tab with `.click()` on the tab element.
- After the click, make sure the Editor has focus again: if focus isn't inside `.cm-editor`, focus `.cm-content` on the next animation frame.
- If the tab row is missing (the `editorTabs` project setting is off), do nothing and `console.warn` once.

**Manual checklist (3+ tabs open):**
- [ ] `Ctrl+Alt+l` / `Ctrl+Alt+h` move one tab right or left, in both Normal and Insert mode, and stop at the ends.
- [ ] `gt` / `gT` move one tab and wrap at the ends, in Normal mode only.
- [ ] `Ctrl+Alt+2` opens the second tab. `Ctrl+Alt+9` opens the last. `Ctrl+Alt+8` with 3 tabs does nothing.
- [ ] After every switch the cursor is in the Editor and typing works at once.
- [ ] Image tabs: switching to one shows the preview. Record in the Outcome whether focus can get stuck there.

## Outcome

**Nothing was checked on live Overleaf.** The agent had no browser and could not reach overleaf.com. `tabTarget` is covered by `test/tabs.test.js`; the browser glue (`switchTab` in `overleaf-vim.user.js`) has never run in a browser.

Glue as specified: tabs from `.editor-tabs-row [role=tab]`, active is `aria-selected="true"`, `.click()` the target, then on the next animation frame focus `.cm-content` if focus isn't inside `.cm-editor`. A missing tab row logs one `console.warn('overleaf-vim: tab row not found')` and does nothing.

**Deviations:**
- `tabTarget` with `current` −1 and `step` −1 returns the last tab (the plan only specified step +1). It does this with or without `wrap`.

**Unchecked (all manual checklist items):**
- [ ] `Ctrl+Alt+l` / `Ctrl+Alt+h` in Normal and Insert mode, stopping at the ends.
- [ ] `gt` / `gT` wrap, Normal mode only.
- [ ] `Ctrl+Alt+2`, `Ctrl+Alt+9`, and `Ctrl+Alt+8` with 3 tabs doing nothing.
- [ ] Cursor is in the Editor after every switch and typing works at once.
- [ ] Image tabs: preview shows; whether focus can get stuck there is unknown.
