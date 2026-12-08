import { test } from 'node:test'
import assert from 'node:assert/strict'
import { groupByLetter } from '../src/lib/group.ts'
import { normalize } from '../src/lib/normalize.ts'
import type { RawData } from '../src/types.ts'
import { readFileSync } from 'node:fs'

const raw = JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8')) as RawData
const { faculty } = normalize(raw)

test('groups cover every faculty exactly once, letters ascending', () => {
  const groups = groupByLetter(faculty)
  assert.equal(groups.flatMap((g) => g.faculty).length, faculty.length)
  const letters = groups.map((g) => g.letter)
  assert.deepEqual(letters, [...new Set(letters)].sort())
  for (const g of groups) for (const f of g.faculty) assert.equal(f.id[0], g.letter)
})

test('empty input gives no groups', () => {
  assert.deepEqual(groupByLetter([]), [])
})
