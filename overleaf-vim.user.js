// ==UserScript==
// @name        overleaf-vim
// @namespace   overleaf-vim
// @version     0.2.0
// @description Vim-style keyboard navigation for Overleaf
// @match       https://www.overleaf.com/project/*
// @run-at      document-start
// @inject-into auto
// @grant       none
// ==/UserScript==

function keyName(e) {
  if (e.metaKey) return null
  if (e.ctrlKey && e.altKey) {
    const k = e.code.replace(/^Key/, '').replace(/^Digit/, '')
    return (e.shiftKey ? 'C-A-S-' : 'C-A-') + (k.length === 1 ? k.toLowerCase() : k)
  }
  if (e.ctrlKey) return 'C-' + e.key
  if (e.altKey) return 'A-' + e.key
  return e.key
}

const KEYMAP = {
  editor: {
    'C-A-h': 'tab.prev', 'C-A-l': 'tab.next',
    'C-A-1': 'tab.1', 'C-A-2': 'tab.2', 'C-A-3': 'tab.3', 'C-A-4': 'tab.4',
    'C-A-5': 'tab.5', 'C-A-6': 'tab.6', 'C-A-7': 'tab.7', 'C-A-8': 'tab.8',
    'C-A-9': 'tab.last',
    'C-A-e': 'tree.enter',
    'C-A-w': 'palette.closeTab',
    'C-A-o': 'palette.closeOtherTabs',
    'C-A-v': 'palette.pdfTab',
    'C-1': 'editor.focus',
  },
  normal: {
    gt: 'tab.nextWrap', gT: 'tab.prevWrap',
    '<Space>fn': 'palette.newFile', '<Space>fd': 'palette.newFolder', '<Space>fu': 'palette.uploadFile',
    '<Space>vs': 'palette.splitView', '<Space>ve': 'palette.editorOnly', '<Space>vp': 'palette.pdfOnly',
    '<Space>vt': 'palette.pdfTab', '<Space>vf': 'palette.focusMode', '<Space>vP': 'palette.presentation',
    '<Space>,': 'palette.settings', '<Space>wc': 'palette.wordCount', '<Space>hh': 'palette.history',
    '<Space>cr': 'palette.recompileFromScratch', '<Space>cx': 'palette.stopCompile',
    '<Space>jp': 'palette.syncToPdf', '<Space>jc': 'palette.syncToCode', '<Space>ac': 'palette.addComment',
    '<Space>im': 'palette.inlineMath', '<Space>iM': 'palette.displayMath', '<Space>it': 'palette.table',
    '<Space>ic': 'palette.citation', '<Space>il': 'palette.link', '<Space>ir': 'palette.crossReference',
    '<Space>if': 'palette.figure',
  },
  tree: {
    j: 'tree.down', k: 'tree.up', gg: 'tree.top', G: 'tree.bottom',
    'C-d': 'tree.halfPageDown', 'C-u': 'tree.halfPageUp',
    l: 'tree.right', h: 'tree.left', Enter: 'tree.activate',
    Escape: 'tree.exit', 'C-A-e': 'tree.exit', 'C-1': 'tree.exit',
  },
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

const COMMAND_NAMES = [...new Set([...Object.values(KEYMAP).flatMap(Object.values), ...Object.keys(PALETTE)])]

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
  const t = { down: cursor + 1, up: cursor - 1, top: 0, bottom: rows.length - 1,
    halfDown: cursor + pageSize, halfUp: cursor - pageSize }[cmd]
  return Math.max(0, Math.min(rows.length - 1, t))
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

function treeKey(pending, key) {
  const seq = pending + key
  if (Object.hasOwn(KEYMAP.tree, seq)) return { name: KEYMAP.tree[seq], pending: '' }
  if (Object.keys(KEYMAP.tree).some(k => k.length > seq.length && /^[a-z]+$/.test(k) && k.startsWith(seq))) return { pending: seq }
  return pending ? treeKey('', key) : { pending: '' }
}

function findExactRow(titles, label) {
  return titles.findIndex(t => t.trim() === label.trim())
}

function paletteQuery(label) {
  return '>' + label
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
  const rowEls = () => [...document.querySelectorAll('[data-testid=file-tree-list-root] li[role=treeitem]')]
  // A folder's children render in a ul next to its li, not inside it, so count the nested lists.
  const depthOf = el => {
    let d = 0
    while ((el = el.parentElement?.closest('ul[role=tree]')) && el.dataset.testid !== 'file-tree-list-root') d++
    return d
  }
  const rowOf = el => ({
    depth: depthOf(el),
    folder: el.hasAttribute('aria-expanded'),
    expanded: el.getAttribute('aria-expanded') === 'true',
  })
  const treeState = () => {
    const els = rowEls()
    return { els, rows: els.map(rowOf), cursor: els.indexOf(document.activeElement?.closest('li[role=treeitem]')) }
  }
  const focusRow = el => {
    if (!el) return
    holdUntil = 0
    // Overleaf gives folder rows no tabindex, so they can't take focus otherwise.
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1
    el.focus({ preventScroll: true })
    if (document.activeElement !== el) return
    mode = 'tree'
    ;(el.firstElementChild ?? el).scrollIntoView({ block: 'nearest' })
  }
  const toEditor = () => {
    mode = 'editor'
    pending = ''
    editorContent()?.focus()
  }
  const pageSize = els => {
    const r = document.querySelector(TREE)?.getBoundingClientRect()
    const rowH = els[0]?.firstElementChild?.offsetHeight
    if (!r || !rowH) return 1
    return Math.max(1, Math.floor((Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / rowH / 2))
  }
  const move = cmd => () => {
    const { els, rows, cursor } = treeState()
    focusRow(els[treeMove(rows, cursor, cmd, pageSize(els))])
  }
  const toggle = el => {
    const i = rowEls().indexOf(el)
    el.querySelector('button.file-tree-entity-button')?.click()
    requestAnimationFrame(() => focusRow(el.isConnected ? el : rowEls()[i]))
  }
  const act = (els, a) => {
    if (!a) return
    if ('move' in a) focusRow(els[a.move])
    else if ('open' in a) {
      els[a.open].click()
      els[a.open].blur()
      toEditor()
      holdEditorFocus()
    } else toggle(els[a.expand ?? a.collapse ?? a.toggle])
  }
  const withCursor = fn => () => {
    const { els, rows, cursor } = treeState()
    if (cursor >= 0) act(els, fn(rows, cursor))
  }
  Object.assign(COMMANDS, {
    'tree.enter': () => {
      // shortcut: a file inside a collapsed folder isn't in the DOM and the tree gives no path to it, so fall back to row 0.
      const els = rowEls()
      focusRow(els.find(el => el.classList.contains('selected')) || els[0])
    },
    'tree.exit': toEditor,
    'editor.focus': toEditor,
    'tree.down': move('down'), 'tree.up': move('up'),
    'tree.top': move('top'), 'tree.bottom': move('bottom'),
    'tree.halfPageDown': move('halfDown'), 'tree.halfPageUp': move('halfUp'),
    'tree.right': withCursor(treeRight),
    'tree.left': withCursor(treeLeft),
    'tree.activate': withCursor(treeActivate),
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
  STYLE.textContent = `${TREE} li[role=treeitem]:focus > .entity { outline: 2px solid; }`
  document.documentElement.append(STYLE)

  document.addEventListener('focusout', e => {
    if (!e.relatedTarget && !document.hasFocus()) return
    if (mode === 'tree' && e.target.closest?.(TREE) && !e.relatedTarget?.closest?.(TREE)) {
      mode = 'editor'
      pending = ''
    }
  }, true)

  // One listener for both scopes, so the C-A-e that enters Tree mode can't also exit it.
  window.addEventListener('keydown', e => {
    let name
    if (mode === 'tree' && document.activeElement?.closest(TREE + ' li[role=treeitem]')) {
      if (e.target.closest?.('input, textarea')) return
      const key = keyName(e)
      if (key === null) return
      const r = treeKey(pending, key)
      clearTimeout(pendingTimer)
      pending = r.pending
      if (pending) pendingTimer = setTimeout(() => { pending = '' }, 1000)
      if (!r.name && !pending) return
      name = r.name
    } else {
      // Editor keys also work where no Editor has focus (non-text tabs, the page itself), except in dialogs, and in text fields unless it's C-1.
      const a = document.activeElement
      const key = keyName(e)
      if (a && !a.closest('.cm-editor') && !focusLost() && (a.closest(MODAL) ||
        (key !== 'C-1' && (a.isContentEditable || a.closest('input, textarea, select'))))) return
      name = dispatch('editor', key)
      if (!name) return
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
  })
  window.dispatchEvent(new Event('editor:extension-loaded'))

  console.log('overleaf-vim loaded')
}

if (typeof module === 'object') module.exports = { keyName, KEYMAP, PALETTE, COMMAND_NAMES, dispatch, tabTarget, treeMove, treeRight, treeLeft, treeActivate, treeKey, findExactRow, paletteQuery, offscreen }
