import { expect, it } from 'vitest'

import { formatDuration } from '../formatDuration'

it.each([
  [0, '00:00'],
  [5, '00:05'],
  [65, '01:05'],
  [3599, '59:59'],
  [3665, '1:01:05'],
])('formats %i seconds as %s', (seconds, expected) => {
  expect(formatDuration(seconds)).toBe(expected)
})
