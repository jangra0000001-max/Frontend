export const INDIA_TIMEZONE = "Asia/Kolkata"

export interface ISTParts {
  year: number
  month: number // 1-12
  day: number // 1-31
  hour: number // 0-23
  minute: number // 0-59
  second: number // 0-59
}

const istPartsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: INDIA_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
})

export function getISTParts(date: Date = new Date()): ISTParts {
  const parts = istPartsFormatter.formatToParts(date)
  const map: Record<string, string> = {}
  for (const part of parts) {
    if (part.type !== "literal") {
      map[part.type] = part.value
    }
  }
  const hour = Number(map.hour) === 24 ? 0 : Number(map.hour)
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour,
    minute: Number(map.minute),
    second: Number(map.second),
  }
}

export function formatISTDateDDMMYYYY(date: Date = new Date()): string {
  const { day, month, year } = getISTParts(date)
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`
}

export function getISTDateOffsetDDMMYYYY(daysOffset: number, baseDate: Date = new Date()): string {
  const target = new Date(baseDate.getTime() + daysOffset * 24 * 60 * 60 * 1000)
  return formatISTDateDDMMYYYY(target)
}

export function formatISTDateTimeDisplay(date: Date = new Date()): string {
  return date
    .toLocaleString("en-US", {
      timeZone: INDIA_TIMEZONE,
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    })
    .replace(" at ", " ")
}

export function parseTimeToMinutes(timeStr: string | null | undefined): number | null {
  if (!timeStr) return null
  const normalized = String(timeStr).trim().replace(/\s+/g, " ").toUpperCase()
  if (!normalized || normalized === "N/A" || normalized === "--") return null

  const ampmMatch = normalized.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/)
  if (ampmMatch) {
    let h = parseInt(ampmMatch[1], 10)
    const m = parseInt(ampmMatch[2], 10)
    const period = ampmMatch[3]
    if (h < 1 || h > 12 || m < 0 || m > 59) return null
    if (period === "PM" && h !== 12) h += 12
    if (period === "AM" && h === 12) h = 0
    return h * 60 + m
  }

  const h24Match = normalized.match(/^(\d{1,2}):(\d{2})$/)
  if (h24Match) {
    const h = parseInt(h24Match[1], 10)
    const m = parseInt(h24Match[2], 10)
    if (h < 0 || h > 23 || m < 0 || m > 59) return null
    return h * 60 + m
  }

  return null
}

/**
 * Checks if a scheduled time (in IST) has passed for a given DD/MM/YYYY date.
 * If dateStr is omitted, compares against today's IST time.
 */
export function isScheduledTimePassedIST(
  timeStr: string | null | undefined,
  dateStr?: string,
  now: Date = new Date()
): boolean {
  const scheduledMinutes = parseTimeToMinutes(timeStr)
  if (scheduledMinutes === null) return false

  const nowParts = getISTParts(now)
  const todayStr = formatISTDateDDMMYYYY(now)

  if (dateStr && dateStr !== todayStr) {
    const [d, m, y] = dateStr.split("/").map(Number)
    if (!d || !m || !y) return false
    const targetNum = y * 10000 + m * 100 + d
    const todayNum = nowParts.year * 10000 + nowParts.month * 100 + nowParts.day
    if (targetNum < todayNum) return true
    if (targetNum > todayNum) return false
  }

  const nowMinutes = nowParts.hour * 60 + nowParts.minute
  return nowMinutes >= scheduledMinutes
}

/**
 * Preserves leading zeros for 2-digit numerical results (e.g., "00", "01", "09", 0 -> "00").
 * Returns null if the result is missing, empty, or a placeholder.
 */
export function normalizeResultValue(value: unknown): string | null {
  if (value === null || value === undefined) return null
  const str = String(value).trim()
  if (
    !str ||
    str === "-" ||
    str === "--" ||
    str.toUpperCase() === "N/A" ||
    str.toUpperCase() === "WAIT" ||
    str.toUpperCase() === "WAITING..." ||
    str.toLowerCase() === "null" ||
    str.toLowerCase() === "undefined"
  ) {
    return null
  }
  if (/^\d{1,2}$/.test(str)) {
    return str.padStart(2, "0")
  }
  return str
}
