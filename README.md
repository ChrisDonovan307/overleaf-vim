# underleaf

Vim-style keyboard navigation for [Overleaf](https://www.overleaf.com): switch between open-file tabs, move through the file tree, and bind Overleaf's command palette commands to keys.

> Status: in development. The plan is in [`docs/plan/`](docs/plan/00-context.md).

## Requirements

- Firefox with [Violentmonkey](https://violentmonkey.github.io/).
- In Overleaf's settings, **Keybindings: Vim**.
- To use the tab keys, turn on Overleaf's open-file tabs.
- Turn Vimium (or similar) off for `overleaf.com`, because it competes for the same keys.

## Install

1. Open the Violentmonkey dashboard and click **+** → **New**.
2. Replace the template with the contents of [`underleaf.user.js`](underleaf.user.js), then save.
3. Reload your Overleaf project.

## Keys

`C-A-…` keys work anywhere except text fields and dialogs, so they also work on image and other non-text tabs. `C-1` works in text fields too. Tree-mode keys work while tree mode is active. `gt`/`gT` and `<Space>` keys need the editor.
`C-A-x` means `Ctrl+Alt+x`. `<Space>` keys work in vim Normal mode only.

### Tabs

| Key | Action |
|---|---|
| `C-A-h` / `C-A-l` | Previous / next tab (stops at the ends). Normal and Insert mode. |
| `C-A-1` … `C-A-8` | Go to tab 1–8 |
| `C-A-9` | Go to the last tab |
| `gt` / `gT` | Next / previous tab (wraps around). Normal mode. |
| `C-A-w` | Close tab |
| `C-A-o` | Close other tabs |
| `C-1` | Put focus back in the editor, from the file tree or anywhere else |

Each tab number has its own key: `C-A-1`, `C-A-2`, `C-A-3`, `C-A-4`, `C-A-5`, `C-A-6`, `C-A-7`, `C-A-8`.

### File tree (tree mode)

| Key | Action |
|---|---|
| `C-A-e` | Enter tree mode, starting on the open file. Press again to leave. |
| `j` / `k` | Down / up (stops at the ends) |
| `gg` / `G` | Top / bottom |
| `C-d` / `C-u` | Half a page down / up |
| `l` | Expand a folder, or move into an expanded one |
| `h` | Collapse a folder, or move to the parent folder |
| `Enter` | Open the file and return to the editor, or toggle a folder |
| `Escape`, `C-1` | Leave tree mode without opening anything |

Clicking outside the file tree also leaves tree mode.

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
| `<Space>vf` | View: Toggle focus mode |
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

## Development

```sh
node --test
```
