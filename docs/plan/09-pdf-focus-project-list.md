# 09 — PDF download and PDF-only focus, project list keys, top-of-script tables

Read `00-context.md` first, then `08-zoom-sidebar-vimrc.md`.
Files: `overleaf-vim.user.js`, `test/*.test.js`, `README.md`, `docs/plan/00-context.md` (Keymap, `@match`), `docs/GLOSSARY.md`.
Four commits. Each keeps `node --test` passing. A commit that changes the Keymap also updates `README.md` and `00-context.md` in the same commit. Bump `@version` to 0.8.0 in the first commit.

## Goal

- `<Space>pd` downloads the PDF by clicking Overleaf's own Download PDF button.
- With no Editor (PDF-only view, and the separate PDF tab), focus moves into the PDF viewer so the PDF keys work without `C-2`. The `pdf` scope also takes the Leader keys, so `<Space>vs` works from PDF-only view.
- On the project list page (`/project`), the script also applies: the gruvbox colors carry over, `j`/`k`/`gg`/`G`/`C-d`/`C-u` move through the projects in the table, `Enter` opens one, `gi` focuses the search field, `Tab` cycles search → first project → Load more → search, `L` and `<Space>pm` load the next batch, and `<Space>pn` opens Overleaf's New project menu. Existing Tab behavior elsewhere on the page is untouched.
- The key table and the colors at the top of the script are easier to edit: grouped, one binding or declaration per line, each explained.

## 1 — `<Space>pd` downloads the PDF

### Keymap changes (update 00 and README in the same commit)

`normal` scope:

| Key | Command | Change |
|---|---|---|
| `<Space>pd` | `pdf.download` | new |

README: put `<Space>pd` in the PDF section, not the Overleaf commands table.

### Facts about Overleaf (from the open-source code, not checked live)

- **Download PDF button** (`pdf-preview/components/pdf-hybrid-download-button.tsx`): an `OLButton` with `className="pdf-toolbar-btn"`, a `download` attribute, `href={pdfDownloadUrl}` and `aria-label` = English `Download PDF`. `disabled` is true while `pdfDownloadUrl` is unset (before the first compile). It's the only toolbar button with a `download` attribute. It lives in the PDF toolbar, so it is visible in split view and in the PDF tab (and PDF-only view).
- **Not a Palette command.** The command-registry source (`command-palette/hooks/use-command-registry-source.tsx`) has a fixed list of actions and no download action. So `pdf.download` clicks the button directly instead of going through `runPalette`.

### Design

- `pdf.download`: find the visible `.pdf-toolbar-btn[download]` (`checkVisibility()`) and `.click()` it. If there is none, or it is disabled (`disabled`/`data-disabled="true"`), do nothing. Overleaf does the download.
- No pure function needed: it's a one-line DOM click. The only test is the Keymap entry.

### Tests

- `test/core.test.js` `EXPECTED.normal`: add `'<Space>pd': 'pdf.download'`.
- README backtick test covers the new key.

### Manual checklist

- [ ] Split view after a compile: `<Space>pd` downloads the PDF.
- [ ] Before the first compile: `<Space>pd` does nothing.
- [ ] In Insert mode, typing space then `pd` inserts text; the key doesn't fire.

## 2 — PDF-only view focuses the viewer; Leader keys in the `pdf` scope

### Keymap changes (update 00 and README in the same commit)

`pdf` scope: also bind every `<Space>` key from `normal`. Compute this after `KEYMAP` is built, with the existing `pdf` bindings winning:

```js
KEYMAP.pdf = {
  ...Object.fromEntries(Object.entries(KEYMAP.normal).filter(([key]) => key.startsWith('<Space>'))),
  ...KEYMAP.pdf,
}
```

So `<Space>vl` stays `pdf.exit`, and the other `<Space>` keys (like `<Space>vs`, `<Space>vp`, `<Space>pd`) work while the PDF is focused. README: say so in the PDF section (replace "`<Space>` keys work in vim Normal mode only") and mention `<Space>vs` returns to split view from PDF-only view. `00-context.md`: update the `pdf` scope paragraph.

### Facts about Overleaf (from the open-source code, not checked live)

- **Layout** (`ide-react/components/layout/main-layout.tsx`): `#ide-redesign-editor-panel` has the `hidden` class when `!editorIsOpen || view === 'history'`, where `editorIsOpen = view === 'editor' || view === 'file' || pdfLayout === 'sideBySide'`. Switching with `<Space>vp` (View: PDF only), a reload in PDF-only view, and the toolbar layout menu all end with that class present. The PDF panel is `#ide-redesign-pdf-panel`, also `.hidden` in the history view.
- **PDF viewer** (`pdf-preview/components/pdf-js-viewer.tsx`): `.pdfjs-viewer-inner[tabindex=0]` is the focusable scroll container. It only exists/renders visibly when the PDF is shown, so a `checkVisibility()` check skips it in the history view.
- **PDF tab** (`/detached`): the existing automatic focus already polls for the viewer. It only ran once per page load, for `/detached`.

### Design

- Replace the `/detached`-only one-shot focus loop with one `setInterval` (250 ms). On each tick, if `focusLost() && !modalOpen()`, and either the path ends in `/detached` or `#ide-redesign-editor-panel.hidden` exists, focus the visible `.pdfjs-viewer-inner` with `{ preventScroll: true }`. Otherwise do nothing. Clear it? The page script lives for the tab's lifetime, like the existing listeners; no cleanup needed.
- Because the viewer must be visible, the history view is unaffected (its PDF panel is hidden too).
- Why focusing is needed in the first place: the `pdf` scope only applies when focus is inside `.pdfjs-viewer-inner`, or on `/detached` while focus is lost. With no Editor, nothing focuses the viewer when the layout switches to PDF-only, so the keys would otherwise never fire.
- Leader keys in the `pdf` scope: `seqKey` already handles `<Space>…` sequences and the `pdf` scope falls through to `editor` only for keys unbound there. The existing `pdf` `<Space>vl` binding wins over the copied normal key. This makes `<Space>vs` work from PDF-only view, and `C-A-…` keys already fall through to `editor`.
- Side effect: in the `pdf` scope, a lone `<Space>` now starts a Leader sequence and is swallowed (waits 1 s for the next key) instead of natively scrolling the PDF, like Normal mode. Accepted; note it in the README PDF section.

### Tests

- `test/pdf.test.js`: `seqKey('pdf', '', ' ')` → pending `'<Space>'`; then `'v'` → pending `'<Space>v'`; then `'s'` → `{ name: 'palette.splitView', pending: '' }`. `seqKey('pdf', '<Space>', 'l')` → `{ name: 'pdf.exit', pending: '' }`. `zi`/`zo` tests unchanged.
- `test/core.test.js` (or pdf.test): the derived `KEYMAP.pdf` has every normal `<Space>…` key, and its `<Space>vl` value is still `pdf.exit`.

### Manual checklist

- [ ] `<Space>vp`: within ~250 ms `j`/`k` scroll without pressing `C-2`. `<Space>vs` returns to split view with the Editor focused.
- [ ] Reload while in PDF-only view: the PDF keys work without clicking. Same after switching to PDF-only from the toolbar layout menu.
- [ ] Split view, PDF focused: `Escape` returns to the Editor. `<Space>vs` does nothing harmful (already split). `<Space>pd` downloads the PDF.
- [ ] Split view while typing in the Editor: the PDF never takes focus. After closing a dialog, focus returns to the Editor, not the PDF.
- [ ] History view (version history): focus is not moved into a PDF.
- [ ] A lone `<Space>` while the PDF is focused waits and does not scroll the PDF.
- [ ] PDF tab (`/detached`): still focuses on load; keys and `<Space>` sequences work.

## 3 — Project list keys and theme

### Page and scope

- Add a second match line to the userscript header: `// @match https://www.overleaf.com/project`. The existing `/project/*` line does not cover `/project` itself.
- The page is the project list (the dashboard): `location.pathname.replace(/\/$/, '') === '/project'`.
- New `projects` scope in `DEFAULT_KEYMAP`, used on that page instead of `editor`. Keys work anywhere except text fields and dialogs (like `editor`), and nothing in the `projects` scope falls through to `editor`. If a dialog (`modalOpen()`) or a text field is open, let keys through natively (typing `j` in the search field or the New project dialog must type). Enter on a focused button/link is left native.
- No new mode in the `mode` variable is needed: the listener picks the `projects` scope by page URL. `focusRow('projects', el)` must not set `mode` (avoid the tree/outline `focusout` handler and `toEditor`). `LISTS.projects` only supplies `row`/`root`/`rowEls` for `focusRow`, the generic `move` commands, and `pageSize`.

### Keymap changes (update 00 and README in the same commit)

`projects` scope:

| Key | Command | Action |
|---|---|---|
| `j` / `k` | `projects.down` / `projects.up` | Move between projects. With nothing focused: `j` goes to the first, `k` to the last (also from the Load more button). |
| `gg` / `G` | `projects.top` / `projects.bottom` | First / last loaded project |
| `C-d` / `C-u` | `projects.halfPageDown` / `projects.halfPageUp` | Half a visible page of project rows; stops at the ends. With nothing focused: `C-d` lands on the last row of the first half page, `C-u` on the first row of the last half page. |
| `L`, `<Space>pm` | `projects.loadMore` | Click Overleaf's Load more button, then focus the first newly loaded project. Does nothing when every project is already shown. |
| `Enter` | not bound | Opens the focused project (native on the title link). On Load more it native-clicks the button. |
| `gi` | `projects.search` | Focus the search field, selecting the old query. |
| `Tab` | `projects.toggle` | Search field → first project → Load more (when visible) → search field. |
| `<Space>pn` | `projects.new` | Click Overleaf's New project button (opens its menu). |

- Tab is only intercepted while focus is in the search field, on a project title link, or on the Load more button. Everywhere else (and for `Shift+Tab`), Tab is the browser's. `Shift+Tab` stays untouched because `keyName` returns `S-Tab` for `Tab` with Shift held; letters are unaffected (`G` still reports `e.key === 'G'`).
- If no project rows are loaded, Tab on the search field is left to the browser (so it can't get stuck there).
- `<Space>` alone waits for the `pn`/`pm` sequence (no page scroll), then times out after 1 s, like Normal mode.
- README: new "Project list" section with the keys above, and add `projects` to the scope list under "Your keys". `00-context.md`: add the `@match` decision and the `projects` Keymap table. `docs/GLOSSARY.md`: add **Project list** — the page at `/project` that lists your projects in a table; _Avoid_: dashboard, home page.

### Facts about Overleaf (from the open-source code, not checked live)

- **Route:** the project list is `/project`. The Editor is `/project/<id>` and the PDF tab `/project/<id>/detached`.
- **Table** (`project-list/components/table/project-list-table.tsx`, `project-list-table-row.tsx`):
  - `table.project-dash-table` (react-bootstrap `Table` via `OLTable`). Header row in `thead`; project rows in `tbody` as plain `tr` (one per visible project; `.table-active` when selected).
  - Name cell: `td.dash-cell-name` > `a[href="/project/<id>"]` is the title link. A click navigates to the project — the row itself isn't clickable.
  - Row height is the `tr`'s height; the title link is just text inside it.
  - No built-in arrow-key navigation.
- **Search** (`project-list/components/search-form.tsx`): `form.project-search[role=search]` containing a text `OLFormControl` (so `.project-search input`). Its value filters the list as you type.
- **New project** (`project-list/components/new-project-button.tsx`): an `OLDropdown` whose toggle is `OLDropdownToggle.new-project-button` (id prop is `new-project-button`; there may be more than one instance, so take the first visible one). Clicking it opens the menu: Blank project, Upload project, Example project, and so on — the menu items are react-bootstrap dropdown items (arrow keys + Enter work natively). There is no direct command to open the Blank project dialog.
- **Load more** (`project-list/components/load-more.tsx`): rendered as a `div.text-center` below the table. When `hiddenProjectsCount > 0` it has an `OLButton.project-list-load-more-button` ("Show x more projects"; calls `loadMoreProjects()`), plus an "Show all projects" link (`variant="link"`, `className="btn-inline"`; calls `showAllProjects()`). When nothing is hidden neither button is rendered. Clicking Load more appends the next batch of project rows to the table.
- **Theming:** the dashboard stylesheets (`stylesheets/pages/project-list*.scss`) only use CSS variables, including the same `--neutral-*`/`--green-*`/`--blue-*`/`--red-*`/`--yellow-*` palette from `stylesheets/foundations/colors.scss` and the themed aliases from `stylesheets/abstracts/themes-common-variables.scss` (`--content-primary-themed`, `--bg-primary-themed`, `--border-divider-themed`, …), which point at the palette variables the existing `COLORS` overrides. So no extra CSS is expected; verify live.

### TDD: pure functions (write each test first)

- **`keyName`**: return `'S-Tab'` when `e.key === 'Tab' && e.shiftKey`. Test in `test/core.test.js`: `{ key: 'Tab', shiftKey: true }` → `'S-Tab'`, `{ key: 'Tab' }` → `'Tab'`, and existing `G`/`Enter` etc. unchanged.
- **`treeMove` with no focused row (`cursor < 0`)**: `down` → 0, `up` → `rows.length - 1`, `halfDown` → `pageSize - 1`, `halfUp` → `rows.length - pageSize` (all clamped to `[0, len - 1]`); empty rows still `-1`. Test in `test/tree.test.js` with a fixture of 6+ rows and e.g. `pageSize` 2, so `halfUp` lands on `len - 2` and `halfDown` on `1`. Existing cursor ≥ 0 and outline tests must stay green.
- **Tab target**: keep a small pure helper for `projects.toggle` if it needs branching, e.g. `projectTabTarget(where, hasLoadMore)` → `'search' | 'first' | 'loadMore' | null`:
  - `where` is `'search'`, `'row'`, `'loadMore'`, or `'other'`.
  - `search` → `'first'` (or `null` if no rows — pass `hasRows` too, or decide rows exist on the caller side).
  - `row` → `'loadMore'` if `hasLoadMore`, else `'search'`.
  - `loadMore` → `'search'`.
  - `other` → `null` (leave native Tab).
  - Test it in `test/projects.test.js` (new file) or `test/tabs.test.js`; if the helper is not used (logic stays inline in the command), skip the helper and rely on manual checks. Prefer the pure helper since the branch is non-trivial.
- **`EXPECTED.projects`** in `test/core.test.js`: `j`, `k`, `gg`, `G`, `C-d`, `C-u`, `L`, `<Space>pm`, `gi`, `Tab`, `<Space>pn`.
- The README backtick test covers the new keys when the project-list section is added.

### Browser glue

- **`LISTS.projects`**:
  ```js
  projects: {
    root: '.project-dash-table',
    row: '.dash-cell-name a',
    rowEls: () => [...document.querySelectorAll('.project-dash-table .dash-cell-name a')],
    depthOf: () => 0,
  },
  ```
  The generic `for (const name of Object.keys(LISTS))` loop already installs `projects.down/up/top/bottom/halfPageDown/halfPageUp`, `projects.right/left` and `projects.exit`; only the bound ones matter. `focusRow('projects', el)` focuses the title link (it's already focusable, `tabIndex` not needed), scrolls it into view and does not change `mode`. `treeRight`/`treeLeft`/`treeActivate` are not in the generic loop? They are (`projects.right`, `projects.left` via `withCursor`; `projects.activate` is not registered generically — `tree.activate` and `outline.activate` are separate). Fine; only `projects.*` names that are bound need COMMANDS.
- **Focus target from the current page**: compute `scope = 'projects'` in the keydown listener when the path is `/project` (normalized trailing slash), before the existing list/pdf/editor checks; otherwise keep the existing logic. In the non-editor key path, when `scope === 'projects'`, return early (let native) if the target is an `input`, `textarea`, contenteditable or a dialog is open (`modalOpen()`). Keep `e.isTrusted` check as is. Note the editor branch's modal check is different; don't disturb it.
- **Reuse `move`/`pageSize`**: `pageSize` computes row height from `els[0].firstElementChild?.offsetHeight`; for project anchors that's undefined, so add the fallback `els[0].closest('tr')?.offsetHeight` first or after (tree/outline rows are `li`s, not in a table, so they keep their current value). For projects, the table's `getBoundingClientRect()` includes the header; good enough for half-page size.
- **`projects.search`**: `const input = document.querySelector('.project-search input'); input?.focus(); input?.select()`.
- **`projects.new`**: find the first visible `.new-project-button` (`[...document.querySelectorAll('.new-project-button')].find(b => b.checkVisibility())`) and click it. It opens the New project menu; arrow keys and Enter are native.
- **`projects.loadMore`**:
  ```js
  const button = [...document.querySelectorAll('.project-list-load-more-button')].find(b => b.checkVisibility())
  if (!button) return
  const before = LISTS.projects.rowEls().length
  button.click()
  const els = await waitFor(() => LISTS.projects.rowEls().length > before && LISTS.projects.rowEls())
  if (els) focusRow('projects', els[before])
  ```
  (`waitFor` returns the truthy probe value, an array here.) Focus lands on the first newly loaded project. If the count never grows, focus stays where it was.
- **`projects.toggle`** (Tab): inspect `document.activeElement`:
  - inside `.project-search` input → focus first project row (`.dash-cell-name a`) if any; if no rows, leave Tab native.
  - on a project title link → focus visible `.project-list-load-more-button` if present, else focus the search input.
  - on the Load more button → focus the search input.
  - anywhere else → leave Tab native (no preventDefault). If the bound key can't know before `preventDefault`, handle the "no target" case in the listener (e.g. only dispatch/intercept `Tab` in `projects` when there is a target), or have the command return a sentinel the listener checks before `preventDefault()`; keep the listener edit minimal and test the target choice in the pure helper.
- **Theme**: no new CSS expected. If live colors miss something on the dashboard, add rules to `COLORS` in a later commit and update the README "Colors" section.

### Manual checklist

- [ ] `/project` is themed gruvbox in both the light and dark overall themes (top bar, table, search, buttons, New project menu).
- [ ] On the project list, `j`/`k` move the focus ring between project title links and stop at the ends. `Enter` opens the focused project.
- [ ] `gg`/`G` go to the first/last loaded project. `C-d`/`C-u` move half a screen of projects and stop at the ends.
- [ ] With nothing focused on the page, `j` focuses the first project, `k` the last, `C-d`/`C-u` land as described.
- [ ] `gi` focuses the search field with the old text selected; typing filters the list. Typing `j`/`k`/`C-d` in the field types normally.
- [ ] `Tab` from the search field goes to the first project; `Tab` from a project row goes to the Load more button when it is visible, else to the search field; `Tab` from Load more goes to the search field. `Shift+Tab` is native everywhere.
- [ ] With an empty project list (or no projects loaded), Tab on the search field moves natively.
- [ ] `L` and `<Space>pm` each append the next batch and focus the first newly loaded project. When all projects are shown, both do nothing.
- [ ] With focus on the Load more button, `Enter` loads the next batch (focus stays on the button) and `j` moves to the first project.
- [ ] `<Space>pn` opens the New project menu; arrow keys and `Enter` work there. Typing in the dialog's project name field works; with the dialog open, `j`/`k` don't move focus behind it.
- [ ] A lone `<Space>` on the project list does not scroll the page; `<Space>p` then `n` opens the New project menu, `m` loads more.
- [ ] Existing browser Tab behavior on other controls (New project button, checkboxes, tags, action menus, sidebar) is unchanged.

### Out of scope

- The "Show all projects" link stays unbound.
- Archive, delete and trash keys are not added.
- No project list keys outside the cases above (e.g. `C-d` on the welcome page).

## 4 — Top-of-script key table and colors

### Design

- Move `DEFAULT_KEYMAP` up, between `VIMRC` and `KEYS`, so the user sees the whole Keymap in one block before any rebinds. Keep the same values and scope names.
- Format it for editing: one binding per line, scope comment headers, and a short trailing comment on each line saying what the Command does. For `palette.*` Commands the trailing comment is the exact Palette label; for the rest, a short plain description (e.g. `// focus the PDF viewer`). A one-line legend above explains `C-` = Ctrl, `A-` = Alt, `S-` = Shift and `<Space>` = Leader.
- Split `COLORS` into one declaration per line, grouped by Overleaf's color scale with comments, using Overleaf's own names from `services/web/frontend/stylesheets/foundations/colors.scss`:

  | Variables | What Overleaf uses them for |
  |---|---|
  | `--white` | Page background in the light theme |
  | `--neutral-10`, `--neutral-20` | Secondary/tertiary backgrounds in the light theme; `20` also dividers |
  | `--neutral-90`, `--neutral-80`, `--neutral-70` | Primary/secondary/tertiary backgrounds in the dark theme |
  | `--neutral-90`, `--70`, `--60`, `--40` | Text in the light theme: main, secondary, placeholder, disabled |
  | `--neutral-10`, `--20`, `--50`, `--60` | Text in the dark theme: main, secondary, placeholder, disabled |
  | `--neutral-60`, `--70`, `--30`, `--20`, `--80` | Borders in the light (and dark) themes, including hover and disabled |
  | `--green-50`, `--60`, `--10` | Accent background, its hover and pale background (selected file, active tab, Recompile) |
  | `--green-60`, `--70` | Website links and their hover |
  | `--blue-50`, `--60`, `--10` | Editor links (`--link-ui`), active border, info text/backgrounds |
  | `--red-50`, `--60`, `--10` | Danger background, hover and pale background; error text and borders |
  | `--yellow-50`, `--60`, `--10` | Warning background, hover and pale background; warning text |
  | `--content-primary-dark` | Main text in the dark theme |

  Keep the three rules that follow the variables (PDF page tint, canvas blend mode, toolbar logo) with a short comment each.
- Optional test: every `palette.*` line in `DEFAULT_KEYMAP` has a trailing comment that equals its `PALETTE` label (parse the source between the table markers with a regex). Only add if simple; don't contort the source format for it.
- Update README "Your keys" and "Colors" to point to the comments in the file.
- No key or color values change in this commit; Keymap tests must pass untouched.

### Manual checklist

- [ ] After moving the table, `node --test` passes and the keymap behavior is unchanged.
- [ ] Read the top of the script: each scope, key, and color has a readable comment; light and dark themes look exactly as before.

## Outcome

**Nothing was checked on live Overleaf.** All manual checklist items in steps 1–4 are unchecked. `@version` is 0.8.0. The pure parts are covered by `node --test` (Keymap entries, `keyName` `S-Tab`, `treeMove` with no cursor, `projectTabTarget`, Leader sequences in the `pdf` scope, derived `KEYMAP.pdf`, and a test that every default binding has a comment matching its Palette label).

**Deviations:**
- Step 2's test snippet `seqKey('pdf', '<Space>', 'l')` is impossible: `<Space>vl` needs the `v`, and `<Space>l` falls back to `l` (`pdf.right`). The test uses pending `'<Space>v'` instead, matching the existing tree test.
- `EXPECTED.pdf` stays the explicit default table; the copied normal `<Space>` keys and `<Space>vl` override are tested against the derived `KEYMAP.pdf` in `test/pdf.test.js`.
- `focusRow('projects', el)` leaves the title link's `tabIndex` alone (no `-1`), so project title links stay in the browser's native Tab order.
- `KEYMAP.pdf` is derived after `mergeKeymap`, with the merged `pdf` scope spread last, so user `KEYS` overrides in the `pdf` scope still win.
- No new CSS was added for the project list: theming relies on the existing `COLORS` variables, as the dashboard stylesheets use Overleaf's palette variables. Verify on live Overleaf.
- Added a source-level test that each default Keymap binding has a trailing comment and that Palette bindings show their exact Palette label.

**Open risks / to check live:**
- Project list selectors and behavior: `.project-dash-table`, `.dash-cell-name a`, `.project-search input`, `.project-list-load-more-button`, `.new-project-button`, and the `#ide-redesign-editor-panel.hidden` PDF-only condition.
- Whether Light and Dark dashboard pages pick up all gruvbox colors from the existing overrides.
