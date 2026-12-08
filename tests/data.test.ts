import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { normalize, normalizeFaculty, splitCourse } from '../src/lib/normalize.ts'
import type { RawData, RawFaculty } from '../src/types.ts'

const raw = JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8')) as RawData
const data = normalize(raw)
const byId = (id: string) => data.faculty.find((f) => f.id === id)!

test('data.json carries semester and year', () => {
  assert.equal(data.semester, 'Fall')
  assert.equal(data.year, 2026)
})

test('only faculty with a routine are kept; placeholders are gone', () => {
  assert.equal(raw.faculty.length, 263)
  assert.equal(data.faculty.length, 213)
  assert.ok(!data.faculty.some((f) => f.id === 'XXX' || f.id === 'TBC'))
  assert.ok(!data.faculty.some((f) => f.id.startsWith('LT') && /\d/.test(f.id)))
})

test('faculty are sorted alphabetically by initials', () => {
  const ids = data.faculty.map((f) => f.id)
  assert.deepEqual(ids, [...ids].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })))
})

test('splitCourse', () => {
  assert.deepEqual(splitCourse('CSE251-03'), { code: 'CSE251', section: '03' })
  assert.deepEqual(splitCourse('CSE490F-01'), { code: 'CSE490F', section: '01' })
  assert.deepEqual(splitCourse('CSE251'), { code: 'CSE251', section: '' })
})

test('RAO: 6 columns, classes land in the right cells, theory owner is the faculty', () => {
  const rao = byId('RAO')
  assert.equal(rao.slotLabels.length, 6)
  assert.ok(rao.days.every((d) => d.cells.length === 6))
  const sun = rao.days.find((d) => d.day === 'SUN')!
  assert.equal(sun.cells[1].classes[0].course, 'CSE251-03')
  assert.equal(sun.cells[1].classes[0].type, 'theory')
  assert.deepEqual(sun.cells[1].classes[0].faculty, ['RAO'])
  assert.equal(sun.cells[4].classes[0].type, 'lab')
  assert.deepEqual(sun.cells[4].classes[0].faculty, ['RAO', 'PDS'])
  assert.equal(sun.off, false)
})

test('off days are days with no classes', () => {
  const rao = byId('RAO')
  assert.deepEqual(
    rao.days.filter((d) => d.off).map((d) => d.day),
    ['SAT', 'MON', 'WED'],
  )
})

test('same-slot classes are kept together in one cell', () => {
  const azad = byId('AZAD')
  const cell = azad.days.find((d) => d.day === 'SAT')!.cells[2]
  assert.deepEqual(cell.classes.map((c) => c.course), ['CSE420-09', 'CSE420-10'])
})

test('evening classes switch the table to 8 columns; everyone else gets 6', () => {
  const evening = data.faculty.filter((f) => f.slotLabels.length === 8)
  assert.equal(evening.length, 20)
  assert.ok(data.faculty.every((f) => [6, 8].includes(f.slotLabels.length)))
  for (const f of data.faculty) {
    assert.ok(f.days.every((d) => d.cells.length === f.slotLabels.length))
  }
})

test('every class in the raw data appears in the normalised output', () => {
  for (const r of raw.faculty) {
    const f = data.faculty.find((x) => x.id === r.id)
    if (!f) continue
    const n = f.days.flatMap((d) => d.cells.flatMap((c) => c.classes)).length
    assert.equal(n, r.theory.length + r.lab.length, r.id)
  }
})

test('consultation (not in the data yet) marks the cell and prevents an off day', () => {
  const base = raw.faculty.find((f) => f.id === 'RAO') as RawFaculty
  const f = normalizeFaculty({ ...base, consultation: [{ day: 'MON', slot: 2 }] })
  const mon = f.days.find((d) => d.day === 'MON')!
  assert.equal(mon.cells[2].consultation, true)
  assert.equal(mon.off, false)
  const single = normalizeFaculty({ ...base, consultation: { day: 'WED', slot: 0 } })
  assert.equal(single.days.find((d) => d.day === 'WED')!.cells[0].consultation, true)
})

test('a late consultation also widens the table to 8 columns', () => {
  const base = raw.faculty.find((f) => f.id === 'RAO') as RawFaculty
  const f = normalizeFaculty({ ...base, consultation: [{ day: 'MON', slot: 6 }] })
  assert.equal(f.slotLabels.length, 8)
})
