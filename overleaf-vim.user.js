// ==UserScript==
// @name        overleaf-vim
// @namespace   overleaf-vim
// @version     0.8.0
// @description Vim-style keyboard navigation for Overleaf
// @match       https://www.overleaf.com/project/*
// @match       https://www.overleaf.com/project
// @run-at      document-start
// @inject-into auto
// @grant       none
// ==/UserScript==

// Your vim mappings, in vimrc syntax. Only the map family is read: (n|v|i)(nore)map lhs rhs.
const VIMRC = `
imap kj <Esc>
`

// Key notation: C- = Ctrl, A- = Alt, S- = Shift, <Space> = Leader. Each binding's comment says what its Command does (Palette Commands show the exact Palette label).
const DEFAULT_KEYMAP = {
  // editor: anywhere except dialogs and text fields, in any vim mode.
  editor: {
    'C-A-h': 'tab.prev', // previous open-file tab
    'C-A-l': 'tab.next', // next open-file tab
    'C-A-1': 'tab.1', // go to tab 1
    'C-A-2': 'tab.2', // go to tab 2
    'C-A-3': 'tab.3', // go to tab 3
    'C-A-4': 'tab.4', // go to tab 4
    'C-A-5': 'tab.5', // go to tab 5
    'C-A-6': 'tab.6', // go to tab 6
    'C-A-7': 'tab.7', // go to tab 7
    'C-A-8': 'tab.8', // go to tab 8
    'C-A-9': 'tab.last', // go to the last tab
    'C-A-e': 'tree.enter', // enter Tree mode
    'C-A-o': 'outline.enter', // enter Outline mode
    'C-A-BracketLeft': 'divider.left', // make the Editor narrower
    'C-A-BracketRight': 'divider.right', // make the Editor wider
    'C-A-S-h': 'tab.moveLeft', // move the open-file tab left
    'C-A-S-l': 'tab.moveRight', // move the open-file tab right
    'C-A-v': 'palette.pdfTab', // View: PDF in different tab
    'C-A-j': 'review.enter', // toggle the review panel
    'C-A-a': 'review.accept', // accept tracked changes in the selection
    'C-A-r': 'review.reject', // reject tracked changes in the selection
    'C-1': 'editor.focus', // focus the Editor
    'C-2': 'pdf.enter', // focus the PDF viewer
  },
  // normal: Editor focused in vim Normal mode, and tabs with no Editor.
  normal: {
    gt: 'tab.nextWrap', // next open-file tab, wrapping
    gT: 'tab.prevWrap', // previous open-file tab, wrapping
    '<Space>fn': 'palette.newFile', // File: New file
    '<Space>fd': 'palette.newFolder', // File: New folder
    '<Space>fu': 'palette.uploadFile', // File: Upload file
    '<Space>vs': 'palette.splitView', // View: Split view
    '<Space>ve': 'palette.editorOnly', // View: Editor only
    '<Space>vp': 'palette.pdfOnly', // View: PDF only
    '<Space>vt': 'palette.pdfTab', // View: PDF in different tab
    '<Space>vf': 'palette.focusMode', // View: Toggle focus mode
    '<Space>vz': 'palette.focusMode', // View: Toggle focus mode
    '<Space>vP': 'palette.presentation', // Presentation mode
    '<Space>,': 'palette.settings', // Open settings
    '<Space>wc': 'palette.wordCount', // Word count
    '<Space>hh': 'palette.history', // Show version history
    '<Space>cr': 'palette.recompileFromScratch', // Recompile from scratch
    '<Space>cx': 'palette.stopCompile', // Stop compilation
    '<Space>jp': 'palette.syncToPdf', // Go to code location in PDF
    '<Space>jc': 'palette.syncToCode', // Go to PDF location in code
    '<Space>ac': 'palette.addComment', // Add comment
    '<Space>im': 'palette.inlineMath', // Insert: Inline math
    '<Space>iM': 'palette.displayMath', // Insert: Display math
    '<Space>it': 'palette.table', // Insert: Table
    '<Space>ic': 'palette.citation', // Insert: Citation
    '<Space>il': 'palette.link', // Insert: Link
    '<Space>ir': 'palette.crossReference', // Insert: Cross reference
    '<Space>if': 'palette.figure', // Insert: Figure from your computer
    '<Space>ww': 'palette.closeTab', // Close tab
    '<Space>wo': 'palette.closeOtherTabs', // Close other tabs
    '<Space>vr': 'pdf.enter', // focus the PDF viewer
    '<Space>vl': 'editor.focus', // focus the Editor
    '<Space>pd': 'pdf.download', // download the PDF
    '<Space>se': 'tree.enter', // enter Tree mode
    '<Space>sf': 'rail.search', // open project search and focus its field
    '<Space>si': 'rail.integrations', // open integrations
    '<Space>sr': 'review.enter', // toggle the review panel
    '<Space>sc': 'rail.chat', // open chat and focus its field
  },
  // tree: Tree mode active.
  tree: {
    j: 'tree.down', // next row
    k: 'tree.up', // previous row
    gg: 'tree.top', // first row
    G: 'tree.bottom', // last row
    'C-d': 'tree.halfPageDown', // half a page down
    'C-u': 'tree.halfPageUp', // half a page up
    l: 'tree.right', // expand a folder, or move into an expanded one
    h: 'tree.left', // collapse a folder, or move to its parent
    Enter: 'tree.activate', // open a file, or toggle a folder
    Escape: 'tree.exit', // leave Tree mode
    'C-A-e': 'sidebar.close', // close the sidebar and focus the Editor
    'C-1': 'tree.exit', // leave Tree mode
    'C-2': 'pdf.enter', // focus the PDF viewer
    'C-A-j': 'review.enter', // toggle the review panel
    'C-A-o': 'outline.enter', // switch to Outline mode
    'C-A-S-j': 'sidebar.splitDown', // make the File tree taller
    'C-A-S-k': 'sidebar.splitUp', // make the File tree shorter
    'C-A-BracketLeft': 'sidebar.narrower', // make the sidebar narrower
    'C-A-BracketRight': 'sidebar.wider', // make the sidebar wider
  },
  // outline: Outline mode active.
  outline: {
    j: 'outline.down', // next heading
    k: 'outline.up', // previous heading
    gg: 'outline.top', // first heading
    G: 'outline.bottom', // last heading
    'C-d': 'outline.halfPageDown', // half a page down
    'C-u': 'outline.halfPageUp', // half a page up
    l: 'outline.right', // expand a heading, or move to its first child
    h: 'outline.left', // collapse a heading, or move to its parent
    Enter: 'outline.activate', // jump the Editor to the heading
    Escape: 'outline.exit', // leave Outline mode
    'C-A-o': 'sidebar.close', // close the sidebar and focus the Editor
    'C-1': 'outline.exit', // leave Outline mode
    'C-A-S-j': 'sidebar.splitDown', // make the outline taller
    'C-A-S-k': 'sidebar.splitUp', // make the outline shorter
    'C-A-BracketLeft': 'sidebar.narrower', // make the sidebar narrower
    'C-A-BracketRight': 'sidebar.wider', // make the sidebar wider
  },
  // projects: the project list page (/project).
  projects: {
    j: 'projects.down', // next project
    k: 'projects.up', // previous project
    gg: 'projects.top', // first loaded project
    G: 'projects.bottom', // last loaded project
    'C-d': 'projects.halfPageDown', // half a visible page of projects down
    'C-u': 'projects.halfPageUp', // half a visible page of projects up
    L: 'projects.loadMore', // load the next batch of projects
    '<Space>pm': 'projects.loadMore', // load the next batch of projects
    gi: 'projects.search', // focus the search field
    Tab: 'projects.toggle', // cycle search field, projects and Load more
    '<Space>pn': 'projects.new', // open the New project menu
  },
  // pdf: PDF viewer focused, or the PDF tab with focus lost. Also inherits every normal <Space> key.
  pdf: {
    j: 'pdf.down', // scroll down
    k: 'pdf.up', // scroll up
    h: 'pdf.left', // scroll left
    l: 'pdf.right', // scroll right
    'C-d': 'pdf.halfPageDown', // half a page down
    'C-u': 'pdf.halfPageUp', // half a page up
    'C-f': 'pdf.pageDown', // a page down
    'C-b': 'pdf.pageUp', // a page up
    gg: 'pdf.top', // top of the PDF
    G: 'pdf.bottom', // bottom of the PDF
    '=': 'pdf.zoomIn', // zoom in
    zi: 'pdf.zoomIn', // zoom in
    'C-=': 'pdf.zoomIn', // zoom in
    'C-+': 'pdf.zoomIn', // zoom in
    '-': 'pdf.zoomOut', // zoom out
    zo: 'pdf.zoomOut', // zoom out
    'C--': 'pdf.zoomOut', // zoom out
    '<Space>vl': 'pdf.exit', // focus the Editor (nothing in the PDF tab)
    Escape: 'pdf.exit', // focus the Editor (nothing in the PDF tab)
    'C-1': 'pdf.exit', // focus the Editor (nothing in the PDF tab)
  },
}

// Your Keymap changes, by scope (editor, normal, tree, outline, projects, pdf). 'key': 'command' binds; 'key': null unbinds.
// Example: { editor: { 'C-A-h': null, 'C-A-p': 'tab.prev' }, normal: { '<Space>ff': 'palette.newFile' } }
const KEYS = {}

// Gruvbox for Overleaf's UI colors; light and dark themes read opposite ends of each scale. Set to '' for Overleaf's own.
// Overleaf's accent (selection, active tabs, Recompile) is its green scale; it's gruvbox aqua here.
const COLORS = `:root {
  /* --white: page background in the light theme */
  --white: #f9f5d7 !important;

  /* Neutrals: light backgrounds 10 (secondary) and 20 (tertiary, also dividers);
     dark backgrounds 90 (primary), 80 (secondary), 70 (tertiary);
     light text 90 (main), 70 (secondary), 60 (placeholder), 40 (disabled);
     dark text 10 (main), 20 (secondary), 50 (placeholder), 60 (disabled);
     borders 60, 70, 30, 20, 80 (including hover and disabled) */
  --neutral-05: #f2e5bc !important;
  --neutral-10: #ebdbb2 !important;
  --neutral-20: #d5c4a1 !important;
  --neutral-30: #bdae93 !important;
  --neutral-40: #a89984 !important;
  --neutral-50: #928374 !important;
  --neutral-60: #7c6f64 !important;
  --neutral-70: #504945 !important;
  --neutral-80: #3c3836 !important;
  --neutral-85: #282828 !important;
  --neutral-90: #1d2021 !important;

  /* Blue: Editor links (--link-ui), active border, info text and backgrounds: 50, 60, 10 */
  --blue-10: #dee0be !important;
  --blue-20: #b2c7af !important;
  --blue-30: #a7bca6 !important;
  --blue-40: #83a598 !important;
  --blue-50: #076678 !important;
  --blue-60: #0e5a68 !important;
  --blue-70: #13505c !important;

  /* Green: accent background 50, its hover 60, pale background 10 (selected file, active tab, Recompile);
     website links 60 and their hover 70 */
  --green-10: #e5e3ba !important;
  --green-15: #d6d9b1 !important;
  --green-20: #c4cea6 !important;
  --green-30: #afcf93 !important;
  --green-40: #8ec07c !important;
  --green-50: #427b58 !important;
  --green-60: #3d6a4e !important;
  --green-65: #3b644b !important;
  --green-70: #395e47 !important;

  /* Red: danger background 50, its hover 60, pale background 10; error text and borders */
  --red-10: #f0d4b0 !important;
  --red-20: #dfa98d !important;
  --red-30: #fb7b60 !important;
  --red-40: #fb4934 !important;
  --red-50: #9d0006 !important;
  --red-60: #86080d !important;
  --red-70: #740e12 !important;

  /* Yellow: warning background 50, its hover 60, pale background 10; warning text */
  --yellow-10: #f3e2b2 !important;
  --yellow-20: #e6cc91 !important;
  --yellow-30: #facd5d !important;
  --yellow-40: #fabd2f !important;
  --yellow-50: #b57614 !important;
  --yellow-60: #996618 !important;
  --yellow-70: #845b1b !important;

  /* Main text in the dark theme */
  --content-primary-dark: #f2e8cd !important;
}
/* PDF pages get a light beige tint, except in Overleaf's PDF dark mode */
.pdf:not(.pdf-dark-mode) .canvasWrapper { background: #f8f0da; }
/* Blend the PDF canvas into the page tint */
.pdf:not(.pdf-dark-mode) .canvasWrapper > canvas { mix-blend-mode: multiply; }
/* Toolbar logo takes the toolbar's text color */
.toolbar-ol-logo { background: var(--redesign-toolbar-home-link-color) !important; mask: var(--redesign-toolbar-logo-url) center / contain no-repeat; }`

function keyName(e) {
  if (e.metaKey) return null
  if (e.ctrlKey && e.altKey) {
    const k = e.code.replace(/^Key/, '').replace(/^Digit/, '')
    return (e.shiftKey ? 'C-A-S-' : 'C-A-') + (k.length === 1 ? k.toLowerCase() : k)
  }
  if (e.ctrlKey) return 'C-' + e.key
  if (e.altKey) return 'A-' + e.key
  if (e.key === 'Tab' && e.shiftKey) return 'S-Tab'
  return e.key
}

const PALETTE = {
  'palette.newFile': 'File: New file',
  'palette.newFolder': 'File: New folder',
  'palette.uploadFile': 'File: Upload file',
  'palette.splitView': 'View: Split view',
  'palette.editorOnly': 'View: Editor only',
  'palette.pdfOnly': 'View: PDF only',
  'palette.pdfTab': 'View: PDF in different tab',
  'palette.focusMode': 'View: Toggle focus mode',
  'palette.presentation': 'Presentation mode',
  'palette.settings': 'Open settings',
  'palette.wordCount': 'Word count',
  'palette.history': 'Show version history',
  'palette.recompileFromScratch': 'Recompile from scratch',
  'palette.stopCompile': 'Stop compilation',
  'palette.syncToPdf': 'Go to code location in PDF',
  'palette.syncToCode': 'Go to PDF location in code',
  'palette.addComment': 'Add comment',
  'palette.inlineMath': 'Insert: Inline math',
  'palette.displayMath': 'Insert: Display math',
  'palette.table': 'Insert: Table',
  'palette.citation': 'Insert: Citation',
  'palette.link': 'Insert: Link',
  'palette.crossReference': 'Insert: Cross reference',
  'palette.figure': 'Insert: Figure from your computer',
  'palette.closeTab': 'Close tab',
  'palette.closeOtherTabs': 'Close other tabs',
}

const COMMAND_NAMES = [...new Set([...Object.values(DEFAULT_KEYMAP).flatMap(Object.values), ...Object.keys(PALETTE)])]

function mergeKeymap(defaults, overrides, names = COMMAND_NAMES) {
  const keymap = Object.fromEntries(Object.entries(defaults).map(([scope, keys]) => [scope, { ...keys }]))
  const warnings = []
  for (const [scope, keys] of Object.entries(overrides)) {
    if (!Object.hasOwn(keymap, scope)) { warnings.push(`unknown scope ${scope}`); continue }
    for (const [key, name] of Object.entries(keys)) {
      if (name === null) delete keymap[scope][key]
      else if (names.includes(name)) keymap[scope][key] = name
      else warnings.push(`unknown command ${scope}.${key}: ${name}`)
    }
  }
  return { keymap, warnings }
}

const { keymap: KEYMAP, warnings: KEYS_WARNINGS } = mergeKeymap(DEFAULT_KEYMAP, KEYS)
// Leader keys work in the PDF scope too, except where it has its own binding (e.g. <Space>vl).
KEYMAP.pdf = {
  ...Object.fromEntries(Object.entries(KEYMAP.normal).filter(([key]) => key.startsWith('<Space>'))),
  ...KEYMAP.pdf,
}

function dispatch(scope, key) {
  const keys = KEYMAP[scope]
  return keys && Object.hasOwn(keys, key) ? keys[key] : undefined
}

function tabTarget(count, current, action) {
  if (count < 1) return null
  let t
  if (action.last) t = count - 1
  else if (action.nth) t = action.nth - 1
  else if (current < 0) t = action.step > 0 ? 0 : count - 1
  else {
    t = current + action.step
    if (action.wrap) t = (t + count) % count
  }
  return t >= 0 && t < count && t !== current ? t : null
}

function treeMove(rows, cursor, cmd, pageSize) {
  if (!rows.length) return -1
  const last = rows.length - 1
  const t = cursor < 0
    ? { down: 0, up: last, top: 0, bottom: last, halfDown: pageSize - 1, halfUp: rows.length - pageSize }[cmd]
    : { down: cursor + 1, up: cursor - 1, top: 0, bottom: last,
      halfDown: cursor + pageSize, halfUp: cursor - pageSize }[cmd]
  return Math.max(0, Math.min(last, t))
}

function projectTabTarget(where, hasRows, hasLoadMore) {
  if (where === 'search') return hasRows ? 'first' : null
  if (where === 'row') return hasLoadMore ? 'loadMore' : 'search'
  if (where === 'loadMore') return 'search'
  return null
}

function treeRight(rows, cursor) {
  const r = rows[cursor]
  if (!r?.folder) return null
  if (!r.expanded) return { expand: cursor }
  return rows[cursor + 1]?.depth > r.depth ? { move: cursor + 1 } : null
}

function treeLeft(rows, cursor) {
  const r = rows[cursor]
  if (!r) return null
  if (r.folder && r.expanded) return { collapse: cursor }
  for (let i = cursor - 1; i >= 0; i--) if (rows[i].depth < r.depth) return { move: i }
  return null
}

function treeActivate(rows, cursor) {
  if (!rows[cursor]) return null
  return rows[cursor].folder ? { toggle: cursor } : { open: cursor }
}

function seqKey(scope, pending, key) {
  const keys = KEYMAP[scope]
  const seq = pending + (key === ' ' ? '<Space>' : key)
  if (Object.hasOwn(keys, seq)) return { name: keys[seq], pending: '' }
  // Only gg-like and <Space>… sequences buffer, so E, C or < never wait for Escape, C-d or <Space>.
  if (/^(<Space>)?[a-z]*$/.test(seq) && Object.keys(keys).some(k => k.length > seq.length && k.startsWith(seq))) return { pending: seq }
  return pending ? seqKey(scope, '', key) : { pending: '' }
}

function pdfScroll(cmd, { scrollTop, clientHeight, scrollHeight, step }) {
  const t = { down: scrollTop + step, up: scrollTop - step,
    halfDown: scrollTop + clientHeight / 2, halfUp: scrollTop - clientHeight / 2,
    pageDown: scrollTop + clientHeight - step, pageUp: scrollTop - clientHeight + step,
    top: 0, bottom: Infinity }[cmd]
  return Math.max(0, Math.min(scrollHeight - clientHeight, t))
}

function findExactRow(titles, label) {
  return titles.findIndex(t => t.trim() === label.trim())
}

function paletteQuery(label) {
  return '>' + label
}

const VIMRC_CONTEXTS = { '': undefined, n: 'normal', v: 'visual', i: 'insert' }
function parseVimrc(text) {
  return text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('"')).map(line => {
    const m = line.match(/^([nvi]?)(nore)?map\s+(\S+)\s+(.+)$/)
    return m ? { fn: m[2] ? 'noremap' : 'map', lhs: m[3], rhs: m[4], context: VIMRC_CONTEXTS[m[1]] } : { error: line }
  })
}

function offscreen(r, width, height) {
  return r.right <= 0 || r.bottom <= 0 || r.left >= width || r.top >= height
}

if (typeof window !== 'undefined') {
  // Content mode (CSP fallback of @inject-into auto) sees page objects through Xrays.
  const pageWindow = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window
  const toPage = fn => typeof exportFunction === 'function' ? exportFunction(fn, pageWindow) : fn
  const toPageObject = obj => typeof cloneInto === 'function' ? cloneInto(obj, pageWindow) : obj

  const COMMANDS = {}

  const MODAL = '.modal, [aria-modal=true], .command-palette'
  const editorContent = () => [...document.querySelectorAll('.cm-editor .cm-content')].find(c => c.checkVisibility({ visibilityProperty: true }))
  // On non-doc tabs Overleaf parks focus in an off-screen textarea, which counts as lost too.
  const focusLost = () => {
    const a = document.activeElement
    return !a || a === document.body || offscreen(a.getBoundingClientRect(), innerWidth, innerHeight)
  }
  const modalOpen = () => [...document.querySelectorAll(MODAL)].some(m => m.checkVisibility())
  let holdUntil = 0
  // The Editor stays hidden until the doc loads, so keep picking up focus that fell to the page for a while.
  const holdEditorFocus = () => {
    holdUntil = Date.now() + 3000
    const tick = () => {
      if (Date.now() > holdUntil) return
      if (focusLost() && !modalOpen()) editorContent()?.focus()
      setTimeout(tick, 100)
    }
    requestAnimationFrame(tick)
  }

  let warnedNoTabs = false
  const switchTab = action => {
    const tabs = [...document.querySelectorAll('.editor-tabs-row [role=tab]')]
    if (!tabs.length) {
      if (!warnedNoTabs) console.warn('overleaf-vim: tab row not found')
      warnedNoTabs = true
      return
    }
    const target = tabTarget(tabs.length, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'), action)
    if (target === null) return
    tabs[target].click()
    holdEditorFocus()
  }
  Object.assign(COMMANDS, {
    'tab.prev': () => switchTab({ step: -1 }),
    'tab.next': () => switchTab({ step: 1 }),
    'tab.prevWrap': () => switchTab({ step: -1, wrap: true }),
    'tab.nextWrap': () => switchTab({ step: 1, wrap: true }),
    'tab.last': () => switchTab({ last: true }),
  })
  for (let n = 1; n <= 8; n++) COMMANDS['tab.' + n] = () => switchTab({ nth: n })

  let mode = 'editor'
  let pending = '', pendingTimer

  const TREE = '[data-testid=file-tree]'
  const OUTLINE = '.outline-pane'
  // One config per list mode; `row` is the selector of a focusable row inside `root`.
  const LISTS = {
    tree: {
      root: TREE,
      row: 'li[role=treeitem]',
      rowEls: () => [...document.querySelectorAll('[data-testid=file-tree-list-root] li[role=treeitem]')],
      // A folder's children render in a ul next to its li, not inside it, so count the nested lists.
      depthOf: el => {
        let d = 0
        while ((el = el.parentElement?.closest('ul[role=tree]')) && el.dataset.testid !== 'file-tree-list-root') d++
        return d
      },
      toggle: el => el.querySelector('button.file-tree-entity-button')?.click(),
      activate: el => el.click(),
    },
    projects: {
      root: '.project-dash-table',
      row: '.dash-cell-name a',
      rowEls: () => [...document.querySelectorAll('.project-dash-table .dash-cell-name a')],
      depthOf: () => 0,
    },
    outline: {
      root: OUTLINE,
      row: 'li.outline-item',
      rowEls: () => [...document.querySelectorAll('.outline-item-list-root li.outline-item')],
      // Unlike the File tree, a heading's children are nested inside its li.
      depthOf: el => {
        let d = 0
        while ((el = el.parentElement?.closest('li.outline-item'))) d++
        return d
      },
      toggle: el => el.querySelector(':scope > .outline-item-row button.outline-item-expand-collapse-btn')?.click(),
      activate: el => el.querySelector(':scope > .outline-item-row button.outline-item-link')?.click(),
    },
  }
  const listState = name => {
    const list = LISTS[name]
    const els = list.rowEls()
    const rows = els.map(el => ({
      depth: list.depthOf(el),
      folder: el.hasAttribute('aria-expanded'),
      expanded: el.getAttribute('aria-expanded') === 'true',
    }))
    return { els, rows, cursor: els.indexOf(document.activeElement?.closest(list.row)) }
  }
  const focusRow = (name, el) => {
    if (!el) return
    holdUntil = 0
    // Overleaf gives folder and outline rows no tabindex, so they can't take focus otherwise.
    // Project title links are already focusable and must stay in the native Tab order.
    if (name !== 'projects' && !el.hasAttribute('tabindex')) el.tabIndex = -1
    el.focus({ preventScroll: true })
    if (document.activeElement !== el) return
    if (name !== 'projects') mode = name
    ;(el.firstElementChild ?? el).scrollIntoView({ block: 'nearest' })
  }
  // Focus mode hides the sidebar panel; this class shows it while a list mode needs it.
  const SIDEBAR = '[id^=ide-redesign-sidebar-panel-]'
  const peekSidebar = on => document.body.classList.toggle('overleaf-vim-peek', on)
  const toEditor = () => {
    mode = 'editor'
    pending = ''
    peekSidebar(false)
    editorContent()?.focus()
  }
  const pageSize = (name, els) => {
    const r = document.querySelector(LISTS[name].root)?.getBoundingClientRect()
    const rowH = els[0]?.firstElementChild?.offsetHeight || els[0]?.closest('tr')?.offsetHeight
    if (!r || !rowH) return 1
    return Math.max(1, Math.floor((Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / rowH / 2))
  }
  const move = (name, cmd) => () => {
    // Inside an open dropdown menu, j/k move through its items instead of the list behind it.
    const menu = name === 'projects' && document.activeElement?.closest('.dropdown-menu')
    if (menu) {
      if (cmd === 'down' || cmd === 'up') {
        const items = [...menu.querySelectorAll('.dropdown-item:not(.disabled)')].filter(el => el.checkVisibility())
        const i = items.findIndex(el => el.contains(document.activeElement))
        items[treeMove(items, i, cmd, 1)]?.focus()
      }
      return
    }
    const { els, rows, cursor } = listState(name)
    focusRow(name, els[treeMove(rows, cursor, cmd, pageSize(name, els))])
  }
  const toggle = (name, el) => {
    const i = LISTS[name].rowEls().indexOf(el)
    LISTS[name].toggle(el)
    requestAnimationFrame(() => focusRow(name, el.isConnected ? el : LISTS[name].rowEls()[i]))
  }
  const act = (name, els, a) => {
    if (!a) return
    if ('move' in a) focusRow(name, els[a.move])
    else if ('open' in a) {
      LISTS[name].activate(els[a.open])
      els[a.open].blur()
      toEditor()
      holdEditorFocus()
    } else toggle(name, els[a.expand ?? a.collapse ?? a.toggle])
  }
  const withCursor = (name, fn) => () => {
    const { els, rows, cursor } = listState(name)
    if (cursor >= 0) act(name, els, fn(rows, cursor))
  }
  for (const name of Object.keys(LISTS)) Object.assign(COMMANDS, {
    [name + '.exit']: toEditor,
    [name + '.down']: move(name, 'down'), [name + '.up']: move(name, 'up'),
    [name + '.top']: move(name, 'top'), [name + '.bottom']: move(name, 'bottom'),
    [name + '.halfPageDown']: move(name, 'halfDown'), [name + '.halfPageUp']: move(name, 'halfUp'),
    [name + '.right']: withCursor(name, treeRight),
    [name + '.left']: withCursor(name, treeLeft),
  })
  // The rail shows one panel at a time (Ctrl+J swaps the File tree for the review panel).
  // Clicking the tab that is already open closes it, so click only a closed one.
  const openRail = key => {
    const tab = document.querySelector(`.ide-rail-tab-link[data-rr-ui-event-key="${key}"]`)
    if (tab && !tab.classList.contains('open-rail')) tab.click()
  }
  // Like Overleaf's Ctrl+J: clicking the open tab collapses the sidebar.
  const closeRail = () => {
    toEditor()
    document.querySelector('.ide-rail-tab-link.open-rail')?.click()
  }
  // shortcut: focuses the panel's first visible text field (search box, chat message), check the selector if a panel gets the wrong one.
  const railPanel = key => async () => {
    openRail(key)
    const field = await waitFor(() => [...document.querySelectorAll('.ide-rail-tab-content .active :is(input, textarea)')].find(el => el.checkVisibility()))
    if (field) {
      holdUntil = 0
      field.focus()
    }
  }
  // Shift+F10 opens the Editor's right-click menu at the selection; it lists accept/reject only over tracked changes.
  const CONTEXT_MENU = '.editor-context-menu-container'
  const reviewSelection = label => async () => {
    const content = editorContent()
    if (!content) return
    content.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', code: 'F10', shiftKey: true, bubbles: true, cancelable: true }))
    const menu = await waitFor(() => document.querySelector(CONTEXT_MENU))
    if (!menu) return console.warn('overleaf-vim: the editor context menu did not open')
    const button = [...menu.querySelectorAll('button')].find(b => b.textContent.trim() === label)
    if (!button) {
      menu.querySelector('.dropdown-menu')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      return console.warn('overleaf-vim: no tracked changes in the selection')
    }
    button.click()
    refocusAfterPalette()
  }
  Object.assign(COMMANDS, {
    'tree.enter': async () => {
      peekSidebar(true)
      openRail('file-tree')
      const els = await waitFor(() => { const els = LISTS.tree.rowEls(); return els[0]?.checkVisibility() && els })
      // shortcut: a file inside a collapsed folder isn't in the DOM and the tree gives no path to it, so fall back to row 0.
      if (els) focusRow('tree', els.find(el => el.classList.contains('selected')) || els[0])
    },
    'tree.activate': withCursor('tree', treeActivate),
    // Overleaf's own Ctrl+J event: opens the review panel, or collapses it if it's open.
    'review.enter': () => {
      if (mode !== 'editor') toEditor()
      window.dispatchEvent(new Event('ui.toggle-review-panel'))
    },
    'review.accept': reviewSelection('Accept selected changes'),
    'review.reject': reviewSelection('Reject selected changes'),
    'outline.enter': async () => {
      peekSidebar(true)
      openRail('file-tree')
      if (document.querySelector('.outline-pane-disabled')) return peekSidebar(false), console.warn('overleaf-vim: the file outline is only available for .tex files')
      if (!document.querySelector('.outline-body')) document.querySelector('.outline-header button')?.click()
      const els = await waitFor(() => { const els = LISTS.outline.rowEls(); return els.length && els })
      if (els) focusRow('outline', els.find(el => el.getAttribute('aria-current') === 'true') || els[0])
    },
    // Enter on a heading always jumps, never toggles.
    'outline.activate': withCursor('outline', (rows, cursor) => ({ open: cursor })),
    'editor.focus': toEditor,
    'sidebar.close': closeRail,
    'rail.search': railPanel('full-project-search'),
    'rail.integrations': railPanel('integrations'),
    'rail.chat': railPanel('chat'),
  })

  const PDF = '.pdfjs-viewer-inner'
  const pdfViewer = () => document.activeElement?.closest(PDF) ?? [...document.querySelectorAll(PDF)].find(el => el.checkVisibility())
  // The PDF tab (/detached) has no Editor, so there the keys also apply while focus is lost.
  const inPdf = () => document.activeElement?.closest(PDF) || (location.pathname.endsWith('/detached') && focusLost())
  const PDF_STEP = 60 // shortcut: fixed step of about 3 lines at normal zoom, scale it with the zoom if it feels wrong.
  const scrollPdf = (cmd, horizontal) => () => {
    const el = pdfViewer()
    if (!el) return
    const top = pdfScroll(cmd, horizontal
      ? { scrollTop: el.scrollLeft, clientHeight: el.clientWidth, scrollHeight: el.scrollWidth, step: PDF_STEP }
      : { scrollTop: el.scrollTop, clientHeight: el.clientHeight, scrollHeight: el.scrollHeight, step: PDF_STEP })
    el.scrollTo({ [horizontal ? 'left' : 'top']: top, behavior: 'instant' })
  }
  Object.assign(COMMANDS, {
    'pdf.enter': () => {
      const el = [...document.querySelectorAll(PDF)].find(el => el.checkVisibility())
      if (!el) return console.warn('overleaf-vim: no visible PDF viewer')
      holdUntil = 0
      el.focus({ preventScroll: true })
    },
    'pdf.exit': toEditor,
    'pdf.down': scrollPdf('down'), 'pdf.up': scrollPdf('up'),
    'pdf.left': scrollPdf('up', true), 'pdf.right': scrollPdf('down', true),
    'pdf.halfPageDown': scrollPdf('halfDown'), 'pdf.halfPageUp': scrollPdf('halfUp'),
    'pdf.pageDown': scrollPdf('pageDown'), 'pdf.pageUp': scrollPdf('pageUp'),
    'pdf.top': scrollPdf('top'), 'pdf.bottom': scrollPdf('bottom'),
    // Overleaf zooms on Ctrl+= / Ctrl+- in the viewer, so browser zoom (per site, so every Overleaf tab) never fires.
    'pdf.zoomIn': () => pdfViewer()?.dispatchEvent(new KeyboardEvent('keydown', { key: '=', ctrlKey: true, bubbles: true })),
    'pdf.zoomOut': () => pdfViewer()?.dispatchEvent(new KeyboardEvent('keydown', { key: '-', ctrlKey: true, bubbles: true })),
    'pdf.download': () => {
      const button = [...document.querySelectorAll('.pdf-toolbar-btn[download]')].find(b => b.checkVisibility())
      if (button && !button.disabled && button.dataset.disabled !== 'true') button.click()
    },
  })
  const PROJECT_SEARCH = '.project-search input'
  const loadMoreButton = () => [...document.querySelectorAll('.project-list-load-more-button')].find(b => b.checkVisibility())
  const projectTabState = () => {
    const a = document.activeElement
    const where = a?.matches(PROJECT_SEARCH) ? 'search'
      : a?.closest('.project-dash-table .dash-cell-name a') ? 'row'
        : a?.matches('.project-list-load-more-button') ? 'loadMore' : 'other'
    return projectTabTarget(where, LISTS.projects.rowEls().length > 0, !!loadMoreButton())
  }
  Object.assign(COMMANDS, {
    'projects.loadMore': async () => {
      const button = loadMoreButton()
      if (!button) return
      const before = LISTS.projects.rowEls().length
      button.click()
      const els = await waitFor(() => LISTS.projects.rowEls().length > before && LISTS.projects.rowEls())
      if (els) focusRow('projects', els[before])
    },
    'projects.search': () => {
      const input = document.querySelector(PROJECT_SEARCH)
      input?.focus()
      input?.select()
    },
    'projects.toggle': () => {
      const target = projectTabState()
      if (target === 'first') LISTS.projects.rowEls()[0]?.focus()
      else if (target === 'loadMore') loadMoreButton()?.focus()
      else if (target === 'search') document.querySelector(PROJECT_SEARCH)?.focus()
    },
    'projects.new': async () => {
      const toggle = [...document.querySelectorAll('.new-project-button')].find(b => b.checkVisibility())
      if (!toggle) return
      toggle.click()
      const scope = toggle.closest('.new-project-dropdown') ?? document
      const menu = await waitFor(() => [...scope.querySelectorAll('[role=menu]')].find(m => m.checkVisibility())
        ?? [...document.querySelectorAll('[role=menu]')].find(m => m.checkVisibility()))
      const item = menu && [...menu.querySelectorAll('.dropdown-item:not(.disabled)')].find(el => el.checkVisibility())
      item?.focus()
    },
  })

  // The PDF tab and PDF-only view have no Editor, so focus the viewer so its keys work.
  setInterval(() => {
    if (!focusLost() || modalOpen()) return
    if (!location.pathname.endsWith('/detached') && !document.querySelector('#ide-redesign-editor-panel.hidden')) return
    const el = [...document.querySelectorAll(PDF)].find(el => el.checkVisibility())
    if (el) el.focus({ preventScroll: true })
  }, 250)

  // react-resizable-panels moves a handle on arrow-key keydown. Pick the handle by the panel next to it.
  const moveHandle = (nextTo, key) => () => {
    const handle = [...document.querySelectorAll('[data-panel-resize-handle-id]')].find(nextTo)
    if (handle?.dataset.panelResizeHandleEnabled !== 'true') return
    handle.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
  }
  const pdfDivider = h => h.nextElementSibling?.id === 'ide-redesign-pdf-panel'
  const outlineSplit = h => h.nextElementSibling?.id === 'ide-redesign-file-outline'
  const sidebarEdge = h => h.previousElementSibling?.id.startsWith('ide-redesign-sidebar-panel')
  // Overleaf reorders tabs only by drag and drop, so fake a drop on the neighbor.
  const moveTab = step => () => {
    const tabs = [...document.querySelectorAll('.editor-tabs-row [role=tab]')]
    const current = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true')
    const target = current < 0 ? null : tabTarget(tabs.length, current, { step })
    if (target === null) return
    const r = tabs[target].getBoundingClientRect()
    const dataTransfer = new pageWindow.DataTransfer()
    dataTransfer.setData('text/x.tab-id', tabs[current].dataset.tabId)
    tabs[target].dispatchEvent(new pageWindow.DragEvent('drop', {
      bubbles: true, cancelable: true, dataTransfer, clientX: step > 0 ? r.right - 1 : r.left + 1,
    }))
  }
  Object.assign(COMMANDS, {
    'divider.left': moveHandle(pdfDivider, 'ArrowLeft'), 'divider.right': moveHandle(pdfDivider, 'ArrowRight'),
    'sidebar.splitDown': moveHandle(outlineSplit, 'ArrowDown'), 'sidebar.splitUp': moveHandle(outlineSplit, 'ArrowUp'),
    'sidebar.narrower': moveHandle(sidebarEdge, 'ArrowLeft'), 'sidebar.wider': moveHandle(sidebarEdge, 'ArrowRight'),
    'tab.moveLeft': moveTab(-1), 'tab.moveRight': moveTab(1),
  })

  const PALETTE_INPUT = '.command-palette-input input'
  const togglePalette = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', ctrlKey: true, bubbles: true }))
  const waitFor = async probe => {
    const end = performance.now() + 1000
    for (;;) {
      const v = probe()
      if (v) return v
      if (performance.now() >= end) return null
      await new Promise(requestAnimationFrame)
    }
  }
  // Overleaf drops focus to the page when the Palette, or the dialog its command opened, closes.
  const refocusAfterPalette = () => {
    let quietSince = 0
    const tick = () => {
      if (modalOpen()) quietSince = 0
      else if (!quietSince) quietSince = Date.now()
      else if (Date.now() - quietSince >= 300) return focusLost() && editorContent()?.focus()
      setTimeout(tick, 100)
    }
    tick()
  }
  let paletteBusy = false
  const runPalette = async label => {
    if (paletteBusy) return
    paletteBusy = true
    try {
      if (!document.querySelector('.command-palette')) togglePalette()
      const input = await waitFor(() => document.querySelector(PALETTE_INPUT))
      let button = null
      if (input) {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, paletteQuery(label))
        input.dispatchEvent(new Event('input', { bubbles: true }))
        button = await waitFor(() => {
          const rows = [...document.querySelectorAll('li.command-palette-result')]
          const i = findExactRow(rows.map(r => r.querySelector('.command-palette-result-title')?.textContent ?? ''), label)
          return rows[i]?.querySelector('button[role=menuitem]')
        })
      }
      if (button) return button.click()
      if (document.querySelector('.command-palette')) togglePalette()
      console.warn('overleaf-vim: palette command not available:', label)
    } finally {
      paletteBusy = false
      refocusAfterPalette()
    }
  }
  for (const name of Object.keys(PALETTE)) COMMANDS[name] = () => runPalette(PALETTE[name])

  const STYLE = document.createElement('style')
  STYLE.textContent = `${TREE} li[role=treeitem]:focus > .entity, .outline-item:focus > .outline-item-row { outline: 2px solid; }
.overleaf-vim-peek ${SIDEBAR}.hidden { display: block !important; }\n${COLORS}`
  document.documentElement.append(STYLE)

  document.addEventListener('focusout', e => {
    if (!e.relatedTarget && !document.hasFocus()) return
    const root = LISTS[mode]?.root
    if (root && e.target.closest?.(root) && !e.relatedTarget?.closest?.(root)) {
      mode = 'editor'
      pending = ''
      // Tree to outline stays inside the sidebar, so keep it shown.
      if (!e.relatedTarget?.closest?.(SIDEBAR)) peekSidebar(false)
    }
  }, true)

  const seq = (scope, key) => {
    const r = seqKey(scope, pending, key)
    clearTimeout(pendingTimer)
    pending = r.pending
    if (pending) pendingTimer = setTimeout(() => { pending = '' }, 1000)
    return r.name
  }

  // One listener for every scope, so the C-A-e that enters Tree mode can't also exit it.
  window.addEventListener('keydown', e => {
    // Skip our own synthetic keys (zoom, Divider, Palette), so pdf.zoomIn can't trigger itself.
    if (!e.isTrusted) return
    let name
    const list = LISTS[mode]
    const scope = location.pathname.replace(/\/$/, '') === '/project' ? 'projects'
      : list && document.activeElement?.closest(`${list.root} ${list.row}`) ? mode : inPdf() ? 'pdf' : 'editor'
    if (scope !== 'editor') {
      if (e.target.closest?.('input, textarea') || e.target.isContentEditable) return
      if (scope === 'projects' && modalOpen()) return
      const key = keyName(e)
      if (key === null) return
      // Outline and PDF keys with no binding there fall through to the editor scope.
      const fallsThrough = scope === 'outline' || scope === 'pdf'
      name = seq(scope, key) ?? (pending || !fallsThrough ? undefined : dispatch('editor', key))
      if (!name && !pending) return
      if (name === 'projects.toggle' && !projectTabState()) return
    } else {
      // Editor keys also work where no Editor has focus (non-text tabs, the page itself), except in dialogs, and in text fields unless it's C-1 or C-2.
      const a = document.activeElement
      const key = keyName(e)
      if (key === null) return
      if (a && !a.closest('.cm-editor') && !focusLost() && (a.closest(MODAL) ||
        (!['editor.focus', 'pdf.enter'].includes(dispatch('editor', key)) && (a.isContentEditable || a.closest('input, textarea, select'))))) return
      // With no Editor (image or linked-file tab) Vim never sees normal-mode keys, so run them here.
      if (!editorContent() && focusLost()) {
        name = seq('normal', key) ?? (pending ? undefined : dispatch('editor', key))
        if (!name && !pending) return
      } else {
        name = dispatch('editor', key)
        if (!name) return
      }
    }
    e.preventDefault()
    e.stopImmediatePropagation()
    if (name) COMMANDS[name]()
  }, true)

  let vimMapped = false
  window.addEventListener('UNSTABLE_editor:extensions', e => {
    if (vimMapped) return
    const Vim = (e.wrappedJSObject || e).detail?.CodeMirrorVim?.Vim
    if (!Vim) return console.warn('overleaf-vim: vim API not found')
    vimMapped = true
    // The default <Space> -> l mapping would win over our <Space>… sequences.
    // unmap throws if the mapping is already gone (Overleaf pins a fork).
    try {
      Vim.unmap('<Space>')
      Vim.map('<Space>', 'l', 'visual')
    } catch {}
    for (const [keys, name] of Object.entries(KEYMAP.normal)) {
      Vim.defineAction(name, toPage(() => { COMMANDS[name]() }))
      Vim.mapCommand(keys, 'action', name, toPageObject({}), toPageObject({ context: 'normal' }))
    }
    for (const m of parseVimrc(VIMRC)) {
      if (m.error) console.warn('overleaf-vim: VIMRC line ignored:', m.error)
      else Vim[m.fn](m.lhs, m.rhs, m.context)
    }
  })
  window.dispatchEvent(new Event('editor:extension-loaded'))

  for (const w of KEYS_WARNINGS) console.warn('overleaf-vim: KEYS entry ignored:', w)
  console.log('overleaf-vim loaded')
}

if (typeof module === 'object') module.exports = { keyName, KEYMAP, DEFAULT_KEYMAP, KEYS, mergeKeymap, PALETTE, COMMAND_NAMES, dispatch, tabTarget, treeMove, treeRight, treeLeft, treeActivate, projectTabTarget, seqKey, pdfScroll, parseVimrc, VIMRC, findExactRow, paletteQuery, offscreen }
