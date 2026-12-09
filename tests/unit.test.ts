import test from 'node:test'
import assert from 'node:assert/strict'

import {
  normalizeResultValue,
  parseTimeToMinutes,
  isScheduledTimePassedIST,
  formatISTDateDDMMYYYY,
} from '../lib/timezone'
import {
  computeISTPublishAtISO,
  getISTDateISO,
  isResultPubliclyVisible,
  normalizeTwoDigitNumber,
  formatTime12h,
  normalizeTime24h,
  isValidISODate,
} from '../lib/ist'
import {
  validateResultNumber,
  isValidDDMMYYYY,
  isValidTimeAMPM,
  isValidEmail,
  isValidHttpUrl,
  sanitizeText,
  sanitizeRichText,
  toSlug,
} from '../lib/validation'
import { apiUrl } from '../lib/api-url'
import { DEFAULT_PAGES, DEFAULT_PUBLIC_SETTINGS } from '../lib/defaults'

test('Leading zero preservation and missing result handling', () => {
  assert.equal(normalizeResultValue('00'), '00')
  assert.equal(normalizeResultValue('01'), '01')
  assert.equal(normalizeResultValue('09'), '09')
  assert.equal(normalizeResultValue(0), '00')
  assert.equal(normalizeResultValue(7), '07')
  assert.equal(normalizeResultValue('99'), '99')

  assert.equal(normalizeTwoDigitNumber('00'), '00')
  assert.equal(normalizeTwoDigitNumber('04'), '04')
  assert.equal(normalizeTwoDigitNumber(9), '09')
  assert.equal(normalizeTwoDigitNumber(''), null)
  assert.equal(normalizeTwoDigitNumber('--'), null)
  assert.equal(normalizeTwoDigitNumber('WAIT'), null)

  assert.equal(normalizeResultValue(null), null)
  assert.equal(normalizeResultValue(undefined), null)
  assert.equal(normalizeResultValue(''), null)
  assert.equal(normalizeResultValue('-'), null)
  assert.equal(normalizeResultValue('--'), null)
  assert.equal(normalizeResultValue('WAITING...'), null)
})

test('IST publish_at calculation and visibility guard', () => {
  const publishISO = computeISTPublishAtISO('2026-12-08', '05:15:00')
  assert.equal(publishISO, '2026-12-07T23:45:00.000Z')

  const beforeReveal = new Date('2026-12-07T23:44:00.000Z')
  assert.equal(
    isResultPubliclyVisible(
      { status: 'published', publish_at: publishISO, result_number: '04' },
      beforeReveal
    ),
    false
  )

  const atReveal = new Date('2026-12-07T23:45:00.000Z')
  assert.equal(
    isResultPubliclyVisible(
      { status: 'published', publish_at: publishISO, result_number: '04' },
      atReveal
    ),
    true
  )

  const afterReveal = new Date('2026-12-08T12:00:00.000Z')
  assert.equal(
    isResultPubliclyVisible(
      { status: 'scheduled', publish_at: publishISO, result_number: '04' },
      afterReveal
    ),
    false
  )
})

test('Time formatting & ISO date validation helpers', () => {
  assert.equal(formatTime12h('05:15:00'), '5:15 AM')
  assert.equal(formatTime12h('16:40:00'), '4:40 PM')
  assert.equal(formatTime12h('00:05:00'), '12:05 AM')
  assert.equal(normalizeTime24h('5:15'), '05:15:00')
  assert.equal(normalizeTime24h('23:59:59'), '23:59:59')
  assert.equal(normalizeTime24h('25:00'), null)
  assert.equal(isValidISODate('2026-12-08'), true)
  assert.equal(isValidISODate('2026-02-30'), false)
})

test('validateResultNumber, date, email, URL, and XSS sanitization', () => {
  assert.deepEqual(validateResultNumber('00'), { valid: true, normalized: '00' })
  assert.deepEqual(validateResultNumber('9'), { valid: true, normalized: '09' })
  assert.equal(validateResultNumber('100').valid, false)

  assert.equal(isValidDDMMYYYY('04/12/2026'), true)
  assert.equal(isValidDDMMYYYY('29/02/2025'), false)
  assert.equal(isValidTimeAMPM('5:15 AM'), true)
  assert.equal(isValidTimeAMPM('13:00 PM'), false)
  assert.equal(isValidEmail('admin@example.com'), true)
  assert.equal(isValidHttpUrl('https://example.com/path'), true)
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false)
  assert.equal(toSlug('Delhi Bazaar 2026!'), 'delhi-bazaar-2026')

  assert.equal(sanitizeText('<script>alert(1)</script>Hello <b>World</b>'), 'Hello World')
  const cleaned = sanitizeRichText('<p onclick="alert(1)">Safe</p><script>evil()</script>')
  assert.equal(cleaned.includes('<script>'), false)
  assert.equal(cleaned.includes('onclick'), false)
})

test('Asia/Kolkata helpers, frontend apiUrl builder, and defaults', () => {
  assert.equal(parseTimeToMinutes('12:00 AM'), 0)
  assert.equal(parseTimeToMinutes('5:15 AM'), 315)
  const istNoonUtc = new Date('2026-12-04T07:00:00Z')
  assert.equal(formatISTDateDDMMYYYY(istNoonUtc), '04/12/2026')
  assert.equal(isScheduledTimePassedIST('12:00 PM', '04/12/2026', istNoonUtc), true)

  assert.ok(apiUrl('/api/portal').endsWith('/api/portal'))
  assert.ok(apiUrl('api/portal').endsWith('/api/portal'))
  assert.equal(DEFAULT_PUBLIC_SETTINGS.timezone, 'Asia/Kolkata')
  assert.ok(DEFAULT_PAGES.length >= 4)
})

test('IST midnight rollover boundary (11:59 PM -> 12:00 AM -> 1:30 AM) & strict 2-digit guards', () => {
  // 2026-12-08 23:59:59 IST == 2026-12-08 18:29:59 UTC
  assert.equal(getISTDateISO(0, new Date('2026-12-08T18:29:59.000Z')), '2026-12-08')
  // 2026-12-09 00:00:00 IST == 2026-12-08 18:30:00 UTC
  assert.equal(getISTDateISO(0, new Date('2026-12-08T18:30:00.000Z')), '2026-12-09')
  assert.equal(getISTDateISO(-1, new Date('2026-12-08T18:30:00.000Z')), '2026-12-08')
  // 2026-12-09 01:30:00 IST == 2026-12-08 20:00:00 UTC
  assert.equal(getISTDateISO(0, new Date('2026-12-08T20:00:00.000Z')), '2026-12-09')
  assert.equal(computeISTPublishAtISO('2026-12-09', '01:30:00'), '2026-12-08T20:00:00.000Z')

  // Reject malformed non-primitive / float / NaN inputs
  assert.equal(normalizeTwoDigitNumber(NaN), null)
  assert.equal(normalizeTwoDigitNumber(true), null)
  assert.equal(normalizeTwoDigitNumber({}), null)
  assert.equal(normalizeTwoDigitNumber(4.5), null)
  assert.equal(normalizeTwoDigitNumber('005'), null)
})
