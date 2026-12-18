# Overleaf VIM

Vim-style keyboard navigation for [Overleaf](https://www.overleaf.com): switch between open-file tabs, move through the file tree and file outline, scroll the PDF, and bind Overleaf's command palette commands to keys.

## Requirements

- Firefox with [Violentmonkey](https://violentmonkey.github.io/).
- In Overleaf's settings, **Keybindings: Vim**.
- To use the tab keys, turn on Overleaf's open-file tabs.
- Turn Vimium (or similar) off for all of `overleaf.com`, because it competes for the same keys. The PDF in its own tab gets only the PDF scroll keys. For browser tabs and history use Firefox's own keys (`Ctrl+PgUp`/`PgDn`, `Ctrl+W`, `Alt+←`); there is no replacement for link hints.

## Install

1. Open the Violentmonkey dashboard and click **+** → **New**.
2. Replace the template with the contents of [`overleaf-vim.user.js`](overleaf-vim.user.js), then save.
3. Reload your Overleaf project.

## Keys

`C-A-…` keys work anywhere except text fields and dialogs, so they also work on image and other non-text tabs. `C-1` and `C-2` work in text fields too. Tree-mode and outline-mode keys work while that mode is active, and PDF keys while the PDF has focus. `gt`/`gT` and `<Space>` keys work in the editor's Normal mode, and also on tabs with no editor (images, linked files).
`C-A-x` means `Ctrl+Alt+x`. `<Space>` keys work in vim Normal mode, while the PDF has focus, and on the project list.

### Tabs

| Key | Action |
|---|---|
| `C-A-h` / `C-A-l` | Previous / next tab (stops at the ends). Normal and Insert mode. |
| `C-A-1` … `C-A-8` | Go to tab 1–8 |
| `C-A-9` | Go to the last tab |
| `gt` / `gT` | Next / previous tab (wraps around). Normal mode. |
| `C-A-S-h` / `C-A-S-l` | Move the active tab one place left / right (stops at the ends) |
| `<Space>ww` | Close tab |
| `<Space>wo` | Close other tabs |
| `C-1` | Put focus back in the editor, from the file tree or anywhere else |

Each tab number has its own key: `C-A-1`, `C-A-2`, `C-A-3`, `C-A-4`, `C-A-5`, `C-A-6`, `C-A-7`, `C-A-8`.

### File tree (tree mode)

| Key | Action |
|---|---|
| `C-A-e` | Enter tree mode, starting on the open file. Opens the sidebar on the file tree if it is closed or shows another panel (e.g. review). Press again to close the sidebar and return to the editor. |
| `C-A-o` | Switch to outline mode |
| `j` / `k` | Down / up (stops at the ends) |
| `gg` / `G` | Top / bottom |
| `C-d` / `C-u` | Half a page down / up |
| `l` | Expand a folder, or move into an expanded one |
| `h` | Collapse a folder, or move to the parent folder |
| `Enter` | Open the file and return to the editor, or toggle a folder |
| `Escape`, `C-1` | Leave tree mode without opening anything |
| `C-A-S-j` / `C-A-S-k` | Move the split between the file tree and the outline down / up |
| `C-A-BracketLeft` / `C-A-BracketRight` | Make the sidebar narrower / wider (`Ctrl+Alt+[` / `]`) |

Clicking outside the file tree also leaves tree mode.

### File outline (outline mode)

Only for `.tex` files. Opens the outline if it is closed.

| Key | Action |
|---|---|
| `C-A-o` | Enter outline mode, starting on the current heading. Press again to close the sidebar and return to the editor. |
| `j` / `k` | Down / up (stops at the ends) |
| `gg` / `G` | Top / bottom |
| `C-d` / `C-u` | Half a page down / up |
| `l` | Expand a heading, or move to its first child |
| `h` | Collapse a heading, or move to its parent |
| `Enter` | Jump the editor to the heading and return to it |
| `Escape`, `C-1` | Leave outline mode without jumping |

The sidebar keys (`C-A-S-j`, `C-A-S-k`, `Ctrl+Alt+[` / `]`) work here as in tree mode.

Clicking outside the outline also leaves outline mode. Other keys (`C-A-h`, `C-A-e` …) still work.

### Project list

On the project list page (`/project`), keys work anywhere except text fields and dialogs.

| Key | Action |
|---|---|
| `j` / `k` | Next / previous project (stops at the ends). With nothing focused, `j` goes to the first project and `k` to the last. |
| `gg` / `G` | First / last loaded project |
| `C-d` / `C-u` | Half a visible page down / up |
| `L`, `<Space>pm` | Load the next batch of projects and focus the first newly loaded one. Does nothing when all projects are shown. |
| `gi` | Focus the search field, selecting the old query |
| `Tab` | Search field → first project → Load more button → search field. Elsewhere, and for `Shift+Tab`, Tab is the browser's. |
| `<Space>pn` | Open Overleaf's New project menu, focused on its first item; `j` / `k` move through the menu |
| `Enter` | Open the focused project, or activate the focused button |

A lone `<Space>` waits for the next key of a sequence instead of scrolling the page.

### PDF

| Key | Action |
|---|---|
| `<Space>vr`, `C-2` | Focus the PDF (split view), from the editor, file tree, outline or anywhere else. Clicking the PDF does the same. |
| `<Space>vl` | Put focus back in the editor, from the editor or the PDF |
| `j` / `k` | Scroll down / up |
| `h` / `l` | Scroll left / right (when zoomed in) |
| `C-d` / `C-u` | Half a page down / up |
| `C-f` / `C-b` | A page down / up |
| `gg` / `G` | Top / bottom |
| `=`, `zi`, `C-=`, `C-+` | Zoom in |
| `-`, `zo`, `C--` | Zoom out |
| `<Space>pd` | Download the PDF, using Overleaf's Download PDF button |
| `Escape`, `C-1` | Back to the editor |

Zoom keys zoom only the PDF, never the browser page (Firefox zooms per site, so that would zoom the editor tab too).

With no editor (PDF-only view or the separate PDF tab), focus moves into the PDF viewer automatically, so the keys and `<Space>` keys work without clicking first. `<Space>vs` returns to split view from PDF-only view. `C-2` focuses it again. `C-A-…` keys still work from the PDF. A lone `<Space>` while the PDF has focus waits for the next key of a sequence instead of scrolling the PDF.

To search the PDF, use Firefox's `F3` (or `Ctrl+G`). `Ctrl+F` doesn't open Firefox's find bar while the PDF has focus, because it's bound to page down. Firefox only finds text on pages near the ones on screen.

### Sidebar panels

Normal mode. Each key opens that sidebar panel; search and chat also focus their text box.

| Key | Panel |
|---|---|
| `<Space>se` | File tree (tree mode, like `C-A-e`) |
| `<Space>sf` | Project search |
| `<Space>si` | Integrations |
| `<Space>sr` | Review (like `C-A-j`) |
| `<Space>sc` | Chat |

### Review

| Key | Action |
|---|---|
| `C-A-j` | Open or close the review panel in the sidebar, like Overleaf's `Ctrl+J`. Also works from tree mode. |
| `C-A-a` | Accept the tracked changes in the selection (e.g. vim Visual mode). Overleaf asks you to confirm. |
| `C-A-r` | Reject the tracked changes in the selection. Overleaf asks you to confirm. |

### Divider

| Key | Action |
|---|---|
| `C-A-BracketLeft` (`Ctrl+Alt+[`) | Make the editor narrower (split view only) |
| `C-A-BracketRight` (`Ctrl+Alt+]`) | Make the editor wider |

The same keys resize the sidebar in tree and outline mode.

### Your vim mappings

Edit the `VIMRC` string at the top of `overleaf-vim.user.js`. It reads vimrc map lines only (`map`, `noremap`, and their `n`/`v`/`i` forms); other lines are ignored with a console warning. Default: `imap kj <Esc>`. Re-apply your edits when you update the script.

### Your keys

Edit the `KEYS` object at the top of `overleaf-vim.user.js` to rebind, add or unbind any key in the tables above. It is grouped by scope: `editor` (keys that work anywhere), `normal` (vim normal mode), `tree`, `outline`, `pdf` and `projects` (the project list page). Map a key to a command name to bind it, or to `null` to unbind it:

```js
const KEYS = {
  editor: { 'C-A-h': null, 'C-A-p': 'tab.prev' },
  normal: { '<Space>ff': 'palette.newFile' },
}
```

Command names are the ones in `DEFAULT_KEYMAP` and `PALETTE` at the top of the script; each binding there has a comment saying what its Command does, and Palette bindings show their exact Palette label. Keys use the names in the tables above: `C-` is Ctrl, `A-` is Alt, `S-` is Shift. Ctrl+Alt keys use the physical key name (`C-A-BracketLeft`), and `<Space>` starts a sequence. Multi-key sequences must be `<Space>` or lowercase letters until the last key (`<Space>vP` and `gT` work, but `<Space>Fx` doesn't). Unknown scopes and commands are ignored with a console warning. Re-apply your edits when you update the script.

### Colors

The script recolors Overleaf's UI (menus, toolbar, file tree, dialogs) in gruvbox, in both the light and dark overall themes. It sets Overleaf's palette variables (`--neutral-*`, `--blue-*`, `--green-*`, `--red-*`, `--yellow-*`) in the `COLORS` string at the top of `overleaf-vim.user.js`, one declaration per line with comments grouped by Overleaf's color scale saying what Overleaf uses each one for. Overleaf's green accent (the selected file, active tabs, Recompile) becomes gruvbox aqua, and the Overleaf logo takes the toolbar's text color. In the dark theme, UI and editor text is a lighter beige. PDF pages get a light beige tint (except in Overleaf's PDF dark mode). Edit it to change colors, or set it to `''` to keep Overleaf's own. Pick the editor's syntax colors with Overleaf's editor theme setting.

### Overleaf commands

Each key runs the named command in Overleaf's command palette.

| Key | Command |
|---|---|
| `<Space>fn` | File: New file |
| `<Space>fd` | File: New folder |
| `<Space>fu` | File: Upload file |
| `<Space>vs` | View: Split view |
| `<Space>ve` | View: Editor only |
| `<Space>vp` | View: PDF only |
| `<Space>vt`, `C-A-v` | View: PDF in different tab |
| `<Space>vf`, `<Space>vz` | View: Toggle focus mode |
| `<Space>vP` | Presentation mode |
| `<Space>,` | Open settings |
| `<Space>wc` | Word count |
| `<Space>hh` | Show version history |
| `<Space>cr` | Recompile from scratch |
| `<Space>cx` | Stop compilation |
| `<Space>jp` | Go to code location in PDF |
| `<Space>jc` | Go to PDF location in code |
| `<Space>ac` | Add comment |
| `<Space>im` | Insert: Inline math |
| `<Space>iM` | Insert: Display math |
| `<Space>it` | Insert: Table |
| `<Space>ic` | Insert: Citation |
| `<Space>il` | Insert: Link |
| `<Space>ir` | Insert: Cross reference |
| `<Space>if` | Insert: Figure from your computer |

Overleaf's own keys still work: `C-A-p` opens the command palette and file search, and `:w` compiles.

If Overleaf hides a command (for example, **Close tab** with no tabs open), its key does nothing and logs a warning to the console.

