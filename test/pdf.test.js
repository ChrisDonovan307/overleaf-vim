const test = require('node:test')
const assert = require('node:assert/strict')
const { pdfScroll } = require('../overleaf-vim.user.js')

const at = scrollTop => ({ scrollTop, clientHeight: 400, scrollHeight: 2000, step: 60 })

test('pdfScroll steps, half pages and pages', () => {
  assert.equal(pdfScroll('down', at(100)), 160)
  assert.equal(pdfScroll('up', at(100)), 40)
  assert.equal(pdfScroll('halfDown', at(100)), 300)
  assert.equal(pdfScroll('halfUp', at(300)), 100)
  assert.equal(pdfScroll('pageDown', at(100)), 440)
  assert.equal(pdfScroll('pageUp', at(440)), 100)
  assert.equal(pdfScroll('top', at(700)), 0)
  assert.equal(pdfScroll('bottom', at(700)), 1600)
})

test('pdfScroll clamps at both ends', () => {
  assert.equal(pdfScroll('up', at(20)), 0)
  assert.equal(pdfScroll('pageUp', at(100)), 0)
  assert.equal(pdfScroll('down', at(1580)), 1600)
  assert.equal(pdfScroll('halfDown', at(1500)), 1600)
  assert.equal(pdfScroll('down', { scrollTop: 0, clientHeight: 400, scrollHeight: 300, step: 60 }), 0)
})

const { seqKey } = require('../overleaf-vim.user.js')

test('zi and zo zoom the PDF', () => {
  assert.deepEqual(seqKey('pdf', '', 'z'), { pending: 'z' })
  assert.deepEqual(seqKey('pdf', 'z', 'i'), { name: 'pdf.zoomIn', pending: '' })
  assert.deepEqual(seqKey('pdf', 'z', 'o'), { name: 'pdf.zoomOut', pending: '' })
  assert.deepEqual(seqKey('pdf', '', '+'), { name: 'pdf.zoomIn', pending: '' })
})
