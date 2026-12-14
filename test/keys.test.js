const test = require('node:test')
const assert = require('node:assert/strict')
const { mergeKeymap, DEFAULT_KEYMAP, KEYS } = require('../overleaf-vim.user.js')

const BASE = { editor: { 'C-A-h': 'tab.prev', 'C-A-l': 'tab.next' }, tree: { j: 'tree.down' } }
const NAMES = ['tab.prev', 'tab.next', 'tree.down', 'tree.up']

test('mergeKeymap rebinds, adds and unbinds keys', () => {
  const { keymap, warnings } = mergeKeymap(BASE, { editor: { 'C-A-h': null, 'C-A-p': 'tab.prev' }, tree: { j: 'tree.up' } }, NAMES)
  assert.deepEqual(keymap, { editor: { 'C-A-l': 'tab.next', 'C-A-p': 'tab.prev' }, tree: { j: 'tree.up' } })
  assert.deepEqual(warnings, [])
})

test('mergeKeymap leaves the defaults untouched', () => {
  mergeKeymap(BASE, { editor: { 'C-A-h': null } }, NAMES)
  assert.equal(BASE.editor['C-A-h'], 'tab.prev')
})

test('mergeKeymap skips unknown scopes and Command names with a warning', () => {
  const { keymap, warnings } = mergeKeymap(BASE, { nope: { x: 'tab.prev' }, tree: { k: 'tree.typo' } }, NAMES)
  assert.deepEqual(keymap, BASE)
  assert.equal(warnings.length, 2)
})

test('the default KEYS is valid', () => {
  assert.deepEqual(mergeKeymap(DEFAULT_KEYMAP, KEYS).warnings, [])
})
