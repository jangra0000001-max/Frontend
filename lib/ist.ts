import { getISTParts } from "@/lib/timezone"

export const IST_OFFSET = "+05:30"

/**
 * Returns YYYY-MM-DD in Asia/Kolkata (IST) with optional day offset (-1 for yesterday, 0 for today).
 */
export function getISTDateISO(offsetDays = 0, baseDate: Date = new Date()): string {
  const shifted = new Date(baseDate.getTime() + offsetDays * 24 * 60 * 60 * 1000)
  const { year, month, day } = getISTParts(shifted)
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

/**
 * Computes exact UTC ISO timestamp for a given IST YYYY-MM-DD date and HH:MM(:SS) time.
 */
export function computeISTPublishAtISO(resultDateISO: string, timeStr: string): string {
  const cleanDate = resultDateISO.trim()
  const parts = timeStr.trim().split(":")
  const hh = String(parseInt(parts[0] || "0", 10)).padStart(2, "0")
  const mm = String(parseInt(parts[1] || "0", 10)).padStart(2, "0")
  const ss = String(parseInt(parts[2] || "0", 10)).padStart(2, "0")
  const parsed = new Date(`${cleanDate}T${hh}:${mm}:${ss}${IST_OFFSET}`)
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid IST date/time combination: ${cleanDate} ${timeStr}`)
  }
  return parsed.toISOString()
}

/**
 * Strict server-side visibility check.
 * Scheduled or future-timed results MUST NEVER leak before publish_at <= now.
 */
export function isResultPubliclyVisible(
  row:
    | { status?: string | null; publish_at?: string | null; result_number?: string | null }
    | null
    | undefined,
  now: Date = new Date()
): boolean {
  if (!row) return false
  if (row.status !== "published") return false
  if (!row.result_number || !/^\d{2}$/.test(String(row.result_number).trim())) return false
  if (!row.publish_at) return false
  const publishMs = new Date(row.publish_at).getTime()
  if (Number.isNaN(publishMs)) return false
  return publishMs <= now.getTime()
}

/**
 * Preserves leading zeros for 2-digit numbers ('00', '04', '09').
 * Returns null if blank or invalid.
 */
export function normalizeTwoDigitNumber(value: unknown): string | null {
  if (
    value === null ||
    value === undefined ||
    typeof value === "boolean" ||
    typeof value === "object"
  ) {
    return null
  }
  if (typeof value === "number" && (!Number.isFinite(value) || !Number.isInteger(value))) {
    return null
  }
  const str = String(value).trim()
  if (!str) return null
  if (!/^\d{1,2}$/.test(str)) return null
  const n = parseInt(str, 10)
  if (n < 0 || n > 99) return null
  return str.padStart(2, "0")
}

/**
 * Formats Postgres TIME ('05:15:00' or '16:40:00') to '5:15 AM' / '4:40 PM'.
 */
export function formatTime12h(timeStr: string | null | undefined): string {
  if (!timeStr) return ""
  const [hRaw, mRaw] = String(timeStr).trim().split(":")
  const hNum = parseInt(hRaw || "0", 10)
  const mNum = parseInt(mRaw || "0", 10)
  if (Number.isNaN(hNum) || Number.isNaN(mNum)) return String(timeStr)
  const period = hNum >= 12 ? "PM" : "AM"
  const h12 = hNum % 12 === 0 ? 12 : hNum % 12
  return `${h12}:${String(mNum).padStart(2, "0")} ${period}`
}

/**
 * Validates 'YYYY-MM-DD' calendar date.
 */
export function isValidISODate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false
  const [y, m, d] = dateStr.split("-").map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
}

/**
 * Validates 'HH:MM' or 'HH:MM:SS' 24h time string.
 */
export function normalizeTime24h(timeStr: string): string | null {
  const m = String(timeStr || "")
    .trim()
    .match(/^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/)
  if (!m) return null
  return `${m[1].padStart(2, "0")}:${m[2]}:${m[3] || "00"}`
}
