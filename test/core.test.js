const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { keyName, DEFAULT_KEYMAP, PALETTE, COMMAND_NAMES, dispatch, offscreen } = require('../overleaf-vim.user.js')

test('offscreen is true only for rects fully outside the viewport', () => {
  const rect = (left, top, w = 100, h = 20) => ({ left, top, right: left + w, bottom: top + h })
  assert.equal(offscreen(rect(-9999, 0), 1000, 800), true)
  assert.equal(offscreen(rect(1000, 0), 1000, 800), true)
  assert.equal(offscreen(rect(0, 800), 1000, 800), true)
  assert.equal(offscreen(rect(0, -20), 1000, 800), true)
  assert.equal(offscreen(rect(10, 10), 1000, 800), false)
  assert.equal(offscreen(rect(-50, 10), 1000, 800), false)
})

test('keyName builds Ctrl+Alt names from code', () => {
  assert.equal(keyName({ ctrlKey: true, altKey: true, code: 'KeyH', key: '˙' }), 'C-A-h')
  assert.equal(keyName({ ctrlKey: true, altKey: true, code: 'Digit1', key: '¡' }), 'C-A-1')
  assert.equal(keyName({ ctrlKey: true, altKey: true, shiftKey: true, code: 'KeyH', key: 'H' }), 'C-A-S-h')
  assert.equal(keyName({ ctrlKey: true, altKey: true, code: 'BracketLeft', key: '[' }), 'C-A-BracketLeft')
})

test('keyName distinguishes Shift+Tab', () => {
  assert.equal(keyName({ key: 'Tab', shiftKey: true }), 'S-Tab')
  assert.equal(keyName({ key: 'Tab' }), 'Tab')
})

test('keyName handles Ctrl only, no modifiers and Meta', () => {
  assert.equal(keyName({ ctrlKey: true, key: 'd', code: 'KeyD' }), 'C-d')
  assert.equal(keyName({ ctrlKey: true, key: '1', code: 'Digit1' }), 'C-1')
  for (const key of ['j', 'G', 'Enter', 'Escape']) assert.equal(keyName({ key }), key)
  assert.equal(keyName({ metaKey: true, key: 'j' }), null)
  assert.equal(keyName({ metaKey: true, ctrlKey: true, altKey: true, code: 'KeyH' }), null)
})

const EXPECTED = {
  editor: {
    'C-A-h': 'tab.prev', 'C-A-l': 'tab.next',
    'C-A-1': 'tab.1', 'C-A-2': 'tab.2', 'C-A-3': 'tab.3', 'C-A-4': 'tab.4',
    'C-A-5': 'tab.5', 'C-A-6': 'tab.6', 'C-A-7': 'tab.7', 'C-A-8': 'tab.8',
    'C-A-9': 'tab.last',
    'C-A-e': 'tree.enter',
    'C-A-o': 'outline.enter',
    'C-A-BracketLeft': 'divider.left', 'C-A-BracketRight': 'divider.right',
    'C-A-S-h': 'tab.moveLeft', 'C-A-S-l': 'tab.moveRight',
    'C-A-v': 'palette.pdfTab',
    'C-A-j': 'review.enter', 'C-A-a': 'review.accept', 'C-A-r': 'review.reject',
    'C-1': 'editor.focus', 'C-2': 'pdf.enter',
  },
  normal: {
    gt: 'tab.nextWrap', gT: 'tab.prevWrap',
    '<Space>fn': 'palette.newFile', '<Space>fd': 'palette.newFolder', '<Space>fu': 'palette.uploadFile',
    '<Space>vs': 'palette.splitView', '<Space>ve': 'palette.editorOnly', '<Space>vp': 'palette.pdfOnly',
    '<Space>vt': 'palette.pdfTab', '<Space>vf': 'palette.focusMode', '<Space>vz': 'palette.focusMode', '<Space>vP': 'palette.presentation',
    '<Space>,': 'palette.settings', '<Space>wc': 'palette.wordCount', '<Space>hh': 'palette.history',
    '<Space>cr': 'palette.recompileFromScratch', '<Space>cx': 'palette.stopCompile',
    '<Space>jp': 'palette.syncToPdf', '<Space>jc': 'palette.syncToCode', '<Space>ac': 'palette.addComment',
    '<Space>im': 'palette.inlineMath', '<Space>iM': 'palette.displayMath', '<Space>it': 'palette.table',
    '<Space>ic': 'palette.citation', '<Space>il': 'palette.link', '<Space>ir': 'palette.crossReference',
    '<Space>if': 'palette.figure',
    '<Space>ww': 'palette.closeTab', '<Space>wo': 'palette.closeOtherTabs',
    '<Space>vr': 'pdf.enter', '<Space>vl': 'editor.focus', '<Space>pd': 'pdf.download',
    '<Space>se': 'tree.enter', '<Space>sf': 'rail.search', '<Space>si': 'rail.integrations',
    '<Space>sr': 'review.enter', '<Space>sc': 'rail.chat',
  },
  tree: {
    j: 'tree.down', k: 'tree.up', gg: 'tree.top', G: 'tree.bottom',
    'C-d': 'tree.halfPageDown', 'C-u': 'tree.halfPageUp',
    l: 'tree.right', h: 'tree.left', Enter: 'tree.activate',
    Escape: 'tree.exit', 'C-A-e': 'sidebar.close', 'C-1': 'tree.exit',
    'C-2': 'pdf.enter', 'C-A-j': 'review.enter', 'C-A-o': 'outline.enter',
    'C-A-S-j': 'sidebar.splitDown', 'C-A-S-k': 'sidebar.splitUp',
    'C-A-BracketLeft': 'sidebar.narrower', 'C-A-BracketRight': 'sidebar.wider',
  },
  outline: {
    j: 'outline.down', k: 'outline.up', gg: 'outline.top', G: 'outline.bottom',
    'C-d': 'outline.halfPageDown', 'C-u': 'outline.halfPageUp',
    l: 'outline.right', h: 'outline.left', Enter: 'outline.activate',
    Escape: 'outline.exit', 'C-A-o': 'sidebar.close', 'C-1': 'outline.exit',
    'C-A-S-j': 'sidebar.splitDown', 'C-A-S-k': 'sidebar.splitUp',
    'C-A-BracketLeft': 'sidebar.narrower', 'C-A-BracketRight': 'sidebar.wider',
  },
  projects: {
    j: 'projects.down', k: 'projects.up', gg: 'projects.top', G: 'projects.bottom',
    'C-d': 'projects.halfPageDown', 'C-u': 'projects.halfPageUp',
    L: 'projects.loadMore', '<Space>pm': 'projects.loadMore',
    gi: 'projects.search', Tab: 'projects.toggle', '<Space>pn': 'projects.new',
  },
  pdf: {
    j: 'pdf.down', k: 'pdf.up', h: 'pdf.left', l: 'pdf.right',
    'C-d': 'pdf.halfPageDown', 'C-u': 'pdf.halfPageUp', 'C-f': 'pdf.pageDown', 'C-b': 'pdf.pageUp',
    gg: 'pdf.top', G: 'pdf.bottom',
    '=': 'pdf.zoomIn', zi: 'pdf.zoomIn', 'C-=': 'pdf.zoomIn', 'C-+': 'pdf.zoomIn',
    '-': 'pdf.zoomOut', zo: 'pdf.zoomOut', 'C--': 'pdf.zoomOut',
    '<Space>vl': 'pdf.exit', Escape: 'pdf.exit', 'C-1': 'pdf.exit',
  },
}

test('DEFAULT_KEYMAP matches the Keymap in 00 exactly', () => {
  assert.deepEqual(DEFAULT_KEYMAP, EXPECTED)
})

test('every Command in DEFAULT_KEYMAP is a known Command name', () => {
  for (const scope of Object.values(DEFAULT_KEYMAP))
    for (const name of Object.values(scope)) assert.ok(COMMAND_NAMES.includes(name), name)
})

test('every palette Command has its exact label', () => {
  assert.deepEqual(PALETTE, {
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
  })
  for (const name of COMMAND_NAMES.filter(n => n.startsWith('palette.'))) assert.ok(PALETTE[name], name)
})

test('README lists every Keymap key in backticks', () => {
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8')
  for (const [scope, keys] of Object.entries(DEFAULT_KEYMAP))
    for (const key of Object.keys(keys)) assert.ok(readme.includes('`' + key + '`'), `${scope}: ${key}`)
})

test('DEFAULT_KEYMAP comments each binding and matches Palette labels', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'overleaf-vim.user.js'), 'utf8')
  const block = src.slice(src.indexOf('const DEFAULT_KEYMAP = {'), src.indexOf('\nconst KEYS = {}'))
  const re = /^\s+(?:'([^']+)'|([A-Za-z][A-Za-z0-9]*)): '([^']+)',?\s*(?:\/\/ (.*))?$/
  let count = 0
  for (const line of block.split('\n')) {
    const m = line.match(re)
    if (!m) continue
    count++
    const [, quoted, bare, cmd, comment] = m
    assert.ok(comment, `missing comment on ${quoted ?? bare}`)
    if (PALETTE[cmd]) assert.equal(comment, PALETTE[cmd], `${quoted ?? bare}: ${cmd}`)
  }
  assert.ok(count > 100)
})

test('dispatch looks up the Command or returns undefined', () => {
  assert.equal(dispatch('editor', 'C-A-h'), 'tab.prev')
  assert.equal(dispatch('tree', 'C-A-e'), 'sidebar.close')
  assert.equal(dispatch('editor', 'C-A-S-x'), undefined)
  assert.equal(dispatch('editor', 'toString'), undefined)
  assert.equal(dispatch('nope', 'j'), undefined)
})
