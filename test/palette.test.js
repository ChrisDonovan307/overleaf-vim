const { test } = require('node:test')
const assert = require('node:assert/strict')
const { findExactRow, paletteQuery } = require('../overleaf-vim.user.js')

test('findExactRow returns the index of an exact match, not just the first row', () => {
  assert.equal(findExactRow(['View: Split view', 'View: PDF only'], 'View: PDF only'), 1)
  assert.equal(findExactRow(['View: Split view', 'View: PDF only'], 'View: Split view'), 0)
})

test('findExactRow trims both sides', () => {
  assert.equal(findExactRow(['  Word count \n'], 'Word count'), 0)
  assert.equal(findExactRow(['Word count'], '  Word count  '), 0)
})

test('findExactRow does not match prefixes either way', () => {
  assert.equal(findExactRow(['Close other tabs'], 'Close tab'), -1)
  assert.equal(findExactRow(['Close tab'], 'Close other tabs'), -1)
  assert.equal(findExactRow(['Close other tabs', 'Close tab'], 'Close tab'), 1)
})

test('findExactRow handles no matches', () => {
  assert.equal(findExactRow(['No matches'], 'Close tab'), -1)
  assert.equal(findExactRow([], 'Close tab'), -1)
})

test('paletteQuery prefixes >', () => {
  assert.equal(paletteQuery('Close tab'), '>Close tab')
})
