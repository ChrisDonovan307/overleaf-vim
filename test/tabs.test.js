const test = require('node:test')
const assert = require('node:assert/strict')
const { tabTarget } = require('../overleaf-vim.user.js')

test('step stops at the ends', () => {
  assert.equal(tabTarget(3, 2, { step: 1 }), null)
  assert.equal(tabTarget(3, 0, { step: -1 }), null)
  assert.equal(tabTarget(3, 1, { step: 1 }), 2)
  assert.equal(tabTarget(3, 1, { step: -1 }), 0)
})

test('wrap goes around', () => {
  assert.equal(tabTarget(3, 2, { step: 1, wrap: true }), 0)
  assert.equal(tabTarget(3, 0, { step: -1, wrap: true }), 2)
  assert.equal(tabTarget(3, 1, { step: 1, wrap: true }), 2)
})

test('nth and last', () => {
  assert.equal(tabTarget(2, 0, { nth: 3 }), null)
  assert.equal(tabTarget(3, 2, { nth: 1 }), 0)
  assert.equal(tabTarget(5, 0, { last: true }), 4)
})

test('no tabs gives null for every action', () => {
  for (const a of [{ step: 1 }, { step: -1, wrap: true }, { nth: 1 }, { last: true }]) assert.equal(tabTarget(0, -1, a), null)
})

test('no active tab picks the first for step +1', () => {
  assert.equal(tabTarget(3, -1, { step: 1 }), 0)
  assert.equal(tabTarget(3, -1, { step: 1, wrap: true }), 0)
})

test('target equal to current is null', () => {
  assert.equal(tabTarget(3, 1, { nth: 2 }), null)
  assert.equal(tabTarget(3, 2, { last: true }), null)
  assert.equal(tabTarget(1, 0, { step: 1, wrap: true }), null)
})

test('tab moves find no neighbor at the ends', () => {
  assert.equal(tabTarget(3, 0, { step: -1 }), null)
  assert.equal(tabTarget(3, 2, { step: 1 }), null)
  assert.equal(tabTarget(1, 0, { step: 1 }), null)
})
