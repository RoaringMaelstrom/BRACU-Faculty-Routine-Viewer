import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { facultySearch, parseFacultyParam } from '../src/lib/url.ts'
import { normalize } from '../src/lib/normalize.ts'
import { findFacultyById } from '../src/lib/search.ts'
import type { RawData } from '../src/types.ts'

test('parseFacultyParam', () => {
  assert.equal(parseFacultyParam('?f=RAO'), 'RAO')
  assert.equal(parseFacultyParam('?x=1&f=AZAD'), 'AZAD')
  assert.equal(parseFacultyParam('?f=%20rao%20'), 'rao')
  assert.equal(parseFacultyParam(''), null)
  assert.equal(parseFacultyParam('?f='), null)
  assert.equal(parseFacultyParam('?other=RAO'), null)
})

test('facultySearch round-trips through parseFacultyParam', () => {
  assert.equal(facultySearch(null), '')
  assert.equal(facultySearch('RAO'), '?f=RAO')
  for (const id of ['RAO', 'A&B', 'x y']) {
    assert.equal(parseFacultyParam(facultySearch(id)), id)
  }
})

test('findFacultyById is case-insensitive and ignores unknown ids', () => {
  const { faculty } = normalize(
    JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8')) as RawData,
  )
  assert.equal(findFacultyById(faculty, 'rao')?.id, 'RAO')
  assert.equal(findFacultyById(faculty, ' RAO ')?.id, 'RAO')
  assert.equal(findFacultyById(faculty, 'NOPE'), undefined)
  assert.equal(findFacultyById(faculty, 'RAS'), undefined) // no routine -> not in the list
})
