// ==UserScript==
// @name        underleaf
// @namespace   underleaf
// @version     0.1.0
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
    Escape: 'tree.exit', 'C-A-e': 'tree.exit',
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

if (typeof window !== 'undefined') {
  // Content mode (CSP fallback of @inject-into auto) sees page objects through Xrays.
  const pageWindow = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window
  const toPage = fn => typeof exportFunction === 'function' ? exportFunction(fn, pageWindow) : fn
  const toPageObject = obj => typeof cloneInto === 'function' ? cloneInto(obj, pageWindow) : obj

  const COMMANDS = Object.fromEntries(COMMAND_NAMES.map(name => [name, () => console.debug('underleaf', name)]))

  let warnedNoTabs = false
  const switchTab = action => {
    const tabs = [...document.querySelectorAll('.editor-tabs-row [role=tab]')]
    if (!tabs.length) {
      if (!warnedNoTabs) console.warn('underleaf: tab row not found')
      warnedNoTabs = true
      return
    }
    const target = tabTarget(tabs.length, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'), action)
    if (target === null) return
    tabs[target].click()
    requestAnimationFrame(() => {
      if (!document.activeElement?.closest('.cm-editor')) document.querySelector('.cm-content')?.focus()
    })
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

  window.addEventListener('keydown', e => {
    if (mode !== 'editor' || !document.activeElement?.closest('.cm-editor')) return
    const name = dispatch('editor', keyName(e))
    if (!name) return
    e.preventDefault()
    e.stopImmediatePropagation()
    COMMANDS[name]()
  }, true)

  let vimMapped = false
  window.addEventListener('UNSTABLE_editor:extensions', e => {
    if (vimMapped) return
    const Vim = (e.wrappedJSObject || e).detail?.CodeMirrorVim?.Vim
    if (!Vim) return console.warn('underleaf: vim API not found')
    vimMapped = true
    for (const [keys, name] of Object.entries(KEYMAP.normal)) {
      Vim.defineAction(name, toPage(() => COMMANDS[name]()))
      Vim.mapCommand(keys, 'action', name, toPageObject({}), toPageObject({ context: 'normal' }))
    }
  })
  window.dispatchEvent(new Event('editor:extension-loaded'))

  console.log('underleaf loaded')
}

if (typeof module === 'object') module.exports = { keyName, KEYMAP, PALETTE, COMMAND_NAMES, dispatch, tabTarget }
