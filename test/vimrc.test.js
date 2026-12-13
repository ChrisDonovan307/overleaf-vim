const test = require('node:test')
const assert = require('node:assert/strict')
const { parseVimrc, VIMRC } = require('../overleaf-vim.user.js')

test('parseVimrc reads the map family', () => {
  assert.deepEqual(parseVimrc('imap kj <Esc>\nnnoremap Y y$\nvmap < <gv\nmap Q gq'), [
    { fn: 'map', lhs: 'kj', rhs: '<Esc>', context: 'insert' },
    { fn: 'noremap', lhs: 'Y', rhs: 'y$', context: 'normal' },
    { fn: 'map', lhs: '<', rhs: '<gv', context: 'visual' },
    { fn: 'map', lhs: 'Q', rhs: 'gq', context: undefined },
  ])
})

test('parseVimrc keeps spaces in the right-hand side', () => {
  assert.deepEqual(parseVimrc('  nmap <Space>x :echo hi<CR>'), [{ fn: 'map', lhs: '<Space>x', rhs: ':echo hi<CR>', context: 'normal' }])
})

test('parseVimrc skips blanks and comments, flags anything else', () => {
  assert.deepEqual(parseVimrc('\n" comment\n   \nset number\nimap kj'), [{ error: 'set number' }, { error: 'imap kj' }])
})

test('the default VIMRC maps kj to Escape in Insert mode', () => {
  assert.deepEqual(parseVimrc(VIMRC), [{ fn: 'map', lhs: 'kj', rhs: '<Esc>', context: 'insert' }])
})
