const test = require('node:test')
const assert = require('node:assert/strict')
const { treeMove, treeRight, treeLeft, treeActivate, treeKey } = require('../overleaf-vim.user.js')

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

test('treeKey buffers g for gg', () => {
  assert.deepEqual(treeKey('', 'g'), { pending: 'g' })
  assert.deepEqual(treeKey('g', 'g'), { name: 'tree.top', pending: '' })
  assert.deepEqual(treeKey('', 'j'), { name: 'tree.down', pending: '' })
  assert.deepEqual(treeKey('g', 'j'), { name: 'tree.down', pending: '' })
  assert.deepEqual(treeKey('g', 'x'), { pending: '' })
  assert.deepEqual(treeKey('', 'x'), { pending: '' })
})

test('treeKey only buffers lowercase sequences', () => {
  assert.deepEqual(treeKey('', 'E'), { pending: '' })
  assert.deepEqual(treeKey('', 'C'), { pending: '' })
})

test('treeActivate without a row', () => {
  assert.equal(treeActivate(ROWS, -1), null)
})
