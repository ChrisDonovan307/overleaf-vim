const test = require('node:test')
const assert = require('node:assert/strict')
const { projectTabTarget } = require('../overleaf-vim.user.js')

test('Tab cycles search, rows and Load more', () => {
  assert.equal(projectTabTarget('search', true, true), 'first')
  assert.equal(projectTabTarget('search', false, true), null)
  assert.equal(projectTabTarget('row', true, true), 'loadMore')
  assert.equal(projectTabTarget('row', true, false), 'search')
  assert.equal(projectTabTarget('loadMore', true, true), 'search')
  assert.equal(projectTabTarget('other', true, true), null)
  assert.equal(projectTabTarget('other', false, false), null)
})
