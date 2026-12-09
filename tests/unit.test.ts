import { describe, expect, it } from "vitest"
import {
  normalizeResultValue,
  parseTimeToMinutes,
  isScheduledTimePassedIST,
  formatISTDateDDMMYYYY,
} from "../lib/timezone"
import {
  computeISTPublishAtISO,
  getISTDateISO,
  isResultPubliclyVisible,
  normalizeTwoDigitNumber,
  formatTime12h,
  normalizeTime24h,
  isValidISODate,
} from "../lib/ist"
import {
  validateResultNumber,
  isValidDDMMYYYY,
  isValidTimeAMPM,
  isValidEmail,
  isValidHttpUrl,
  sanitizeText,
  sanitizeRichText,
  toSlug,
} from "../lib/validation"
import { apiUrl } from "../lib/api-url"
import { DEFAULT_PAGES, DEFAULT_PUBLIC_SETTINGS } from "../lib/defaults"

describe("Core IST, Validation, Sanitization & API URL Guards", () => {
  it("preserves leading zeros (00-09) and rejects invalid/missing inputs", () => {
    expect(normalizeResultValue("00")).toBe("00")
    expect(normalizeResultValue("01")).toBe("01")
    expect(normalizeResultValue("09")).toBe("09")
    expect(normalizeResultValue(0)).toBe("00")
    expect(normalizeResultValue(7)).toBe("07")
    expect(normalizeResultValue("99")).toBe("99")

    expect(normalizeTwoDigitNumber("00")).toBe("00")
    expect(normalizeTwoDigitNumber("04")).toBe("04")
    expect(normalizeTwoDigitNumber(9)).toBe("09")
    expect(normalizeTwoDigitNumber("")).toBeNull()
    expect(normalizeTwoDigitNumber("--")).toBeNull()
    expect(normalizeTwoDigitNumber("WAIT")).toBeNull()
    expect(normalizeTwoDigitNumber(NaN)).toBeNull()
    expect(normalizeTwoDigitNumber(true)).toBeNull()
    expect(normalizeTwoDigitNumber({})).toBeNull()
    expect(normalizeTwoDigitNumber(4.5)).toBeNull()
    expect(normalizeTwoDigitNumber("005")).toBeNull()

    expect(normalizeResultValue(null)).toBeNull()
    expect(normalizeResultValue(undefined)).toBeNull()
    expect(normalizeResultValue("")).toBeNull()
    expect(normalizeResultValue("-")).toBeNull()
    expect(normalizeResultValue("--")).toBeNull()
    expect(normalizeResultValue("WAITING...")).toBeNull()
  })

  it("enforces IST midnight rollover boundaries and publish_at visibility guard", () => {
    // 2026-12-08 23:59:59 IST == 2026-12-08 18:29:59 UTC
    expect(getISTDateISO(0, new Date("2026-12-08T18:29:59.000Z"))).toBe("2026-12-08")
    // 2026-12-09 00:00:00 IST == 2026-12-08 18:30:00 UTC
    expect(getISTDateISO(0, new Date("2026-12-08T18:30:00.000Z"))).toBe("2026-12-09")
    expect(getISTDateISO(-1, new Date("2026-12-08T18:30:00.000Z"))).toBe("2026-12-08")
    // 2026-12-09 01:30:00 IST == 2026-12-08 20:00:00 UTC
    expect(getISTDateISO(0, new Date("2026-12-08T20:00:00.000Z"))).toBe("2026-12-09")
    expect(computeISTPublishAtISO("2026-12-09", "01:30:00")).toBe("2026-12-08T20:00:00.000Z")

    const publishISO = computeISTPublishAtISO("2026-12-08", "05:15:00")
    expect(publishISO).toBe("2026-12-07T23:45:00.000Z")

    expect(
      isResultPubliclyVisible(
        { status: "published", publish_at: publishISO, result_number: "04" },
        new Date("2026-12-07T23:44:00.000Z")
      )
    ).toBe(false)

    expect(
      isResultPubliclyVisible(
        { status: "published", publish_at: publishISO, result_number: "04" },
        new Date("2026-12-07T23:45:00.000Z")
      )
    ).toBe(true)

    expect(
      isResultPubliclyVisible(
        { status: "scheduled", publish_at: publishISO, result_number: "04" },
        new Date("2026-12-08T12:00:00.000Z")
      )
    ).toBe(false)
  })

  it("formats time, validates ISO dates, and strips XSS payloads including unquoted handlers", () => {
    expect(formatTime12h("05:15:00")).toBe("5:15 AM")
    expect(formatTime12h("16:40:00")).toBe("4:40 PM")
    expect(formatTime12h("00:05:00")).toBe("12:05 AM")
    expect(normalizeTime24h("5:15")).toBe("05:15:00")
    expect(normalizeTime24h("23:59:59")).toBe("23:59:59")
    expect(normalizeTime24h("25:00")).toBeNull()
    expect(isValidISODate("2026-12-08")).toBe(true)
    expect(isValidISODate("2026-02-30")).toBe(false)

    expect(validateResultNumber("00")).toEqual({ valid: true, normalized: "00" })
    expect(validateResultNumber("9")).toEqual({ valid: true, normalized: "09" })
    expect(validateResultNumber("100").valid).toBe(false)

    expect(isValidDDMMYYYY("04/12/2026")).toBe(true)
    expect(isValidDDMMYYYY("29/02/2025")).toBe(false)
    expect(isValidTimeAMPM("5:15 AM")).toBe(true)
    expect(isValidTimeAMPM("13:00 PM")).toBe(false)
    expect(isValidEmail("admin@example.com")).toBe(true)
    expect(isValidHttpUrl("https://example.com/path")).toBe(true)
    expect(isValidHttpUrl("javascript:alert(1)")).toBe(false)
    expect(toSlug("Delhi Bazaar 2026!")).toBe("delhi-bazaar-2026")

    expect(sanitizeText("<script>alert(1)</script>Hello <b>World</b>")).toBe("Hello World")
    const cleaned = sanitizeRichText(
      '<p onclick="alert(1)" onerror=alert(2)>Safe</p><svg onload=alert(3)></svg><script>evil()</script>'
    )
    expect(cleaned).not.toContain("<script>")
    expect(cleaned).not.toContain("<svg")
    expect(cleaned).not.toContain("onclick")
    expect(cleaned).not.toContain("onerror")
  })

  it("hides external backend URL in browser via same-origin relative apiUrl", () => {
    // In Vitest jsdom environment, window is defined -> apiUrl returns same-origin path
    expect(apiUrl("/api/portal")).toBe("/api/portal")
    expect(apiUrl("api/auth/login")).toBe("/api/auth/login")
    expect(parseTimeToMinutes("12:00 AM")).toBe(0)
    expect(parseTimeToMinutes("5:15 AM")).toBe(315)
    const istNoonUtc = new Date("2026-12-04T07:00:00Z")
    expect(formatISTDateDDMMYYYY(istNoonUtc)).toBe("04/12/2026")
    expect(isScheduledTimePassedIST("12:00 PM", "04/12/2026", istNoonUtc)).toBe(true)
    expect(DEFAULT_PUBLIC_SETTINGS.timezone).toBe("Asia/Kolkata")
    expect(DEFAULT_PAGES.length).toBeGreaterThanOrEqual(4)
  })
})
