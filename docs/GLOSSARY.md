# overleaf-vim

Keyboard navigation for the Overleaf editor for people who use its vim keybindings: switching files, moving through the file tree, and Overleaf commands, all without the mouse.

## Language

### Overleaf surfaces

**Editor**:
The CodeMirror text area where a file is edited, in either vim Normal or Insert mode.
_Avoid_: code pane, source pane

**File tree**:
The project's file and folder list in Overleaf's left sidebar.
_Avoid_: sidebar, explorer, file list

**File outline**:
Overleaf's list of a `.tex` file's sections, below the File tree; clicking a heading jumps the Editor to it.
_Avoid_: TOC, outline pane

**Project list**:
The page at `/project` that lists your projects in a table.
_Avoid_: dashboard, home page

**PDF viewer**:
The compiled PDF, either beside the Editor (split view) or in its own browser tab (the PDF tab).
_Avoid_: preview, PDF pane

**Divider**:
The draggable bar between the Editor and the PDF viewer in split view.
_Avoid_: splitter, resize handle, gutter

**Open-file tabs**:
The row of open files across the top of the editor, one tab per open file.
_Avoid_: tabs (unqualified), browser tabs, buffers

**Palette**:
Overleaf's own command palette, opened with `Ctrl+Alt+P`, which searches files and runs Palette commands.
_Avoid_: picker, quick-open, command bar

**Palette command**:
A command listed in the Palette under an exact English label, such as `File: New file`.
_Avoid_: action, menu item

### overleaf-vim concepts

**Tree mode**:
The state in which the File tree has keyboard focus and vim-style keys drive it; it ends with an open, Esc, or click outside.
_Avoid_: sidebar mode, explorer focus

**Tree cursor**:
The File tree row that has keyboard focus in Tree mode; distinct from the file that is currently open.
_Avoid_: selection, highlight

**Outline mode**:
Like Tree mode, but for the File outline; it ends with a jump, Esc, or click outside.
_Avoid_: outline focus

**Command**:
A named overleaf-vim action, such as `tab.next`, that keys bind to.
_Avoid_: shortcut, hotkey (those are the keys, not the action)

**Keymap**:
The single table that binds keys to Commands, grouped by where the keys apply (editor, Normal mode, Tree mode).
_Avoid_: bindings file, shortcuts list

**Leader**:
The `<Space>` prefix for Normal-mode key sequences that run Palette commands.
_Avoid_: prefix key, chord
