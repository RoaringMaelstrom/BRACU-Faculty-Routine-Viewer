import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { normalize } from '../src/lib/normalize.ts'
import { searchFaculty } from '../src/lib/search.ts'
import type { RawData } from '../src/types.ts'

const { faculty } = normalize(
  JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8')) as RawData,
)
const ids = (q: string, limit?: number) => searchFaculty(faculty, q, limit).map((f) => f.id)

test('empty or whitespace query returns nothing', () => {
  assert.deepEqual(ids(''), [])
  assert.deepEqual(ids('   '), [])
})

test('exact initials come first, case-insensitively', () => {
  assert.equal(ids('rao')[0], 'RAO')
  assert.equal(ids('RAO')[0], 'RAO')
})

test('initials matches outrank name matches', () => {
  // Any query that matches both an id and someone else's name: id hits must all precede name-only hits.
  for (const q of ['ra', 'md', 'sa', 'ab']) {
    const res = searchFaculty(faculty, q, 1000)
    let seenNameOnly = false
    for (const f of res) {
      const idHit = f.id.toLowerCase().includes(q)
      if (!idHit) seenNameOnly = true
      else assert.ok(!seenNameOnly, `${q}: id match ${f.id} after a name-only match`)
    }
  }
})

test('initials prefix beats initials contains; ties are alphabetical', () => {
  const res = ids('ra', 1000)
  const prefix = res.filter((i) => i.toLowerCase().startsWith('ra'))
  assert.deepEqual(res.slice(0, prefix.length), prefix)
  assert.deepEqual(prefix, [...prefix].sort((a, b) => a.localeCompare(b)))
})

test('matches by name, ignoring punctuation and case', () => {
  assert.ok(ids('radoan').includes('RAO'))
  assert.ok(ids('Mohammed Radoan').includes('RAO'))
  assert.ok(ids('mohammed  radoan').includes('RAO'))
})

test('no results for gibberish; people without routines are never found', () => {
  assert.deepEqual(ids('zzzzqqqq'), [])
  // "Rasel" matches Annajiat Alim Rasel (AAR, has a routine) but not Md. Rasel Mia (RAS, none).
  assert.deepEqual(ids('Rasel'), ['AAR'])
  assert.ok(!ids('RAS', 1000).includes('RAS'))
})

test('limit is respected', () => {
  assert.equal(ids('a', 5).length, 5)
})
