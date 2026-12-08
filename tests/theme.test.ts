import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isTheme, nextTheme, parseStoredTheme, resolveTheme } from '../src/lib/theme.ts'

test('resolveTheme follows the system only in system mode', () => {
  assert.equal(resolveTheme('system', true), 'dark')
  assert.equal(resolveTheme('system', false), 'light')
  assert.equal(resolveTheme('light', true), 'light')
  assert.equal(resolveTheme('dark', false), 'dark')
})

test('parseStoredTheme accepts valid values and defaults to system', () => {
  assert.equal(parseStoredTheme('light'), 'light')
  assert.equal(parseStoredTheme('dark'), 'dark')
  assert.equal(parseStoredTheme('system'), 'system')
  assert.equal(parseStoredTheme(null), 'system')
  assert.equal(parseStoredTheme(undefined), 'system')
  assert.equal(parseStoredTheme('purple'), 'system')
})

test('nextTheme cycles system -> light -> dark -> system', () => {
  assert.equal(nextTheme('system'), 'light')
  assert.equal(nextTheme('light'), 'dark')
  assert.equal(nextTheme('dark'), 'system')
})

test('isTheme', () => {
  assert.ok(isTheme('dark'))
  assert.ok(!isTheme('Dark'))
  assert.ok(!isTheme(1))
})
