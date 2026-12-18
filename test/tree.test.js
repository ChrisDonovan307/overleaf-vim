const test = require('node:test')
const assert = require('node:assert/strict')
const { treeMove, treeRight, treeLeft, treeActivate, seqKey } = require('../overleaf-vim.user.js')

// 0 main.tex, 1 chapters/ (expanded), 2 intro.tex, 3 method.tex, 4 figures/ (collapsed), 5 refs.bib
const ROWS = [
  { depth: 0, folder: false, expanded: false },
  { depth: 0, folder: true, expanded: true },
  { depth: 1, folder: false, expanded: false },
  { depth: 1, folder: false, expanded: false },
  { depth: 0, folder: true, expanded: false },
  { depth: 0, folder: false, expanded: false },
]

test('treeMove stops at the ends', () => {
  assert.equal(treeMove(ROWS, 5, 'down'), 5)
  assert.equal(treeMove(ROWS, 0, 'up'), 0)
  assert.equal(treeMove(ROWS, 2, 'down'), 3)
  assert.equal(treeMove(ROWS, 2, 'up'), 1)
})

test('treeMove top, bottom and half pages', () => {
  assert.equal(treeMove(ROWS, 3, 'top'), 0)
  assert.equal(treeMove(ROWS, 3, 'bottom'), 5)
  assert.equal(treeMove(ROWS, 4, 'halfDown', 2), 5)
  assert.equal(treeMove(ROWS, 1, 'halfUp', 2), 0)
  assert.equal(treeMove(ROWS, 1, 'halfDown', 2), 3)
})

test('treeMove with no focused row starts from the ends', () => {
  assert.equal(treeMove(ROWS, -1, 'down'), 0)
  assert.equal(treeMove(ROWS, -1, 'up'), 5)
  assert.equal(treeMove(ROWS, -1, 'top'), 0)
  assert.equal(treeMove(ROWS, -1, 'bottom'), 5)
  assert.equal(treeMove(ROWS, -1, 'halfDown', 2), 1)
  assert.equal(treeMove(ROWS, -1, 'halfUp', 2), 4)
  assert.equal(treeMove(ROWS, -1, 'halfDown', 100), 5)
  assert.equal(treeMove(ROWS, -1, 'halfUp', 100), 0)
})

test('treeMove on empty rows is -1', () => {
  for (const cmd of ['down', 'up', 'top', 'bottom', 'halfDown', 'halfUp']) assert.equal(treeMove([], -1, cmd, 2), -1)
})

test('treeRight', () => {
  assert.deepEqual(treeRight(ROWS, 4), { expand: 4 })
  assert.deepEqual(treeRight(ROWS, 1), { move: 2 })
  assert.equal(treeRight([{ depth: 0, folder: true, expanded: true }, { depth: 0, folder: false }], 0), null)
  assert.equal(treeRight([{ depth: 0, folder: true, expanded: true }], 0), null)
  assert.equal(treeRight(ROWS, 0), null)
})

test('treeLeft', () => {
  assert.deepEqual(treeLeft(ROWS, 1), { collapse: 1 })
  assert.deepEqual(treeLeft(ROWS, 3), { move: 1 })
  assert.equal(treeLeft(ROWS, 0), null)
  assert.equal(treeLeft(ROWS, 4), null)
})

test('treeActivate', () => {
  assert.deepEqual(treeActivate(ROWS, 0), { open: 0 })
  assert.deepEqual(treeActivate(ROWS, 4), { toggle: 4 })
  assert.deepEqual(treeActivate(ROWS, 1), { toggle: 1 })
})

test('seqKey buffers g for gg', () => {
  assert.deepEqual(seqKey('tree', '', 'g'), { pending: 'g' })
  assert.deepEqual(seqKey('tree', 'g', 'g'), { name: 'tree.top', pending: '' })
  assert.deepEqual(seqKey('tree', '', 'j'), { name: 'tree.down', pending: '' })
  assert.deepEqual(seqKey('tree', 'g', 'j'), { name: 'tree.down', pending: '' })
  assert.deepEqual(seqKey('tree', 'g', 'x'), { pending: '' })
  assert.deepEqual(seqKey('tree', '', 'x'), { pending: '' })
})

test('seqKey only buffers lowercase sequences', () => {
  assert.deepEqual(seqKey('tree', '', 'E'), { pending: '' })
  assert.deepEqual(seqKey('tree', '', 'C'), { pending: '' })
})

test('treeActivate without a row', () => {
  assert.equal(treeActivate(ROWS, -1), null)
})

test('seqKey buffers <Space> and gg in the pdf and outline scopes', () => {
  let r = seqKey('pdf', '', ' ')
  assert.deepEqual(r, { pending: '<Space>' })
  r = seqKey('pdf', r.pending, 'v')
  assert.deepEqual(r, { pending: '<Space>v' })
  assert.deepEqual(seqKey('pdf', r.pending, 'l'), { name: 'pdf.exit', pending: '' })
  assert.deepEqual(seqKey('pdf', '<Space>', 'x'), { pending: '' })
  assert.deepEqual(seqKey('pdf', '<Space>', 'Escape'), { name: 'pdf.exit', pending: '' })
  assert.deepEqual(seqKey('pdf', '', '<'), { pending: '' })
  assert.deepEqual(seqKey('outline', 'g', 'g'), { name: 'outline.top', pending: '' })
})

test('seqKey resolves normal-mode sequences for tabs with no Editor', () => {
  const r = seqKey('normal', seqKey('normal', '', ' ').pending, 'w')
  assert.deepEqual(r, { pending: '<Space>w' })
  assert.deepEqual(seqKey('normal', r.pending, 'w'), { name: 'palette.closeTab', pending: '' })
  assert.deepEqual(seqKey('normal', 'g', 'T'), { name: 'tab.prevWrap', pending: '' })
  assert.deepEqual(seqKey('normal', '', 'C-A-h'), { pending: '' })
})

// 0 Intro, 1 Method (expanded), 2 Data, 3 Model (collapsed), 4 Results (no children)
const OUTLINE = [
  { depth: 0, folder: false, expanded: false },
  { depth: 0, folder: true, expanded: true },
  { depth: 1, folder: false, expanded: false },
  { depth: 1, folder: true, expanded: false },
  { depth: 0, folder: false, expanded: false },
]

test('outline rows use the tree functions', () => {
  assert.equal(treeMove(OUTLINE, 4, 'down'), 4)
  assert.deepEqual(treeRight(OUTLINE, 1), { move: 2 })
  assert.deepEqual(treeRight(OUTLINE, 3), { expand: 3 })
  assert.equal(treeRight(OUTLINE, 4), null)
  assert.deepEqual(treeLeft(OUTLINE, 3), { move: 1 })
  assert.deepEqual(treeLeft(OUTLINE, 1), { collapse: 1 })
})
