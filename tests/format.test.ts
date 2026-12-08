import { test } from 'node:test'
import assert from 'node:assert/strict'
import { classLines } from '../src/lib/format.ts'
import type { ClassEntry } from '../src/types.ts'

const base: ClassEntry = {
  course: 'CSE251-03', code: 'CSE251', section: '03', type: 'theory', room: '10C-12C', faculty: ['RAO'],
}

test('theory class lines', () => {
  assert.deepEqual(classLines(base), ['CSE251-03', 'Theory · 10C-12C', 'RAO'])
})

test('lab class lists both instructors; missing room is dropped', () => {
  assert.deepEqual(classLines({ ...base, type: 'lab', room: '', faculty: ['AAA', 'BBB'] }), [
    'CSE251-03', 'Lab', 'AAA, BBB',
  ])
})

import { pdfFileName } from '../src/lib/format.ts'

test('pdf file name', () => {
  assert.equal(pdfFileName('RAO', 'Fall', 2026), 'RAO_Fall-2026.pdf')
  assert.equal(pdfFileName('THR', ' Summer  Break ', 2027), 'THR_Summer-Break-2027.pdf')
})
