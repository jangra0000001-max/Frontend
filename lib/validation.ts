/**
 * Strips potentially dangerous HTML/XSS constructs from plain text inputs.
 */
export function sanitizeText(value: unknown): string {
  if (value === null || value === undefined) return ""
  return String(value)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/javascript:/gi, "")
    .trim()
}

/**
 * Sanitizes rich HTML/markdown content by removing script tags, iframes, and inline event handlers.
 */
export function sanitizeRichText(value: unknown): string {
  if (value === null || value === undefined) return ""
  return String(value)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>/gi, "")
    .replace(/<svg[\s\S]*?>[\s\S]*?<\/svg>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript\s*:/gi, "")
    .replace(/data\s*:\s*text\/html/gi, "")
    .trim()
}

export function isNonEmptyString(value: unknown, min = 1, max = 5000): boolean {
  if (typeof value !== "string") return false
  const trimmed = value.trim()
  return trimmed.length >= min && trimmed.length <= max
}

export function isValidSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
}

export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim())
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

export function isValidDDMMYYYY(dateStr: string): boolean {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return false
  const [dd, mm, yyyy] = dateStr.split("/").map(Number)
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31 || yyyy < 1900 || yyyy > 2100) return false
  const testDate = new Date(Date.UTC(yyyy, mm - 1, dd))
  return (
    testDate.getUTCFullYear() === yyyy &&
    testDate.getUTCMonth() === mm - 1 &&
    testDate.getUTCDate() === dd
  )
}

export function isValidTimeAMPM(timeStr: string): boolean {
  return /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i.test(timeStr.trim())
}

/**
 * Validates a 2-digit numerical record (00-99) or explicit waiting/unavailable placeholder.
 * Preserves leading zeros!
 */
export function validateResultNumber(value: unknown): {
  valid: boolean
  normalized: string
  error?: string
} {
  if (value === null || value === undefined) {
    return { valid: false, normalized: "", error: "Result value is required" }
  }
  const trimmed = String(value).trim()
  if (!trimmed) {
    return { valid: false, normalized: "", error: "Result value cannot be empty or whitespace" }
  }
  const upper = trimmed.toUpperCase()
  if (upper === "WAITING..." || upper === "WAIT" || upper === "--" || upper === "N/A") {
    return { valid: true, normalized: upper === "WAIT" ? "WAITING..." : upper }
  }
  if (!/^\d{1,2}$/.test(trimmed)) {
    return {
      valid: false,
      normalized: "",
      error: "Result must be a 2-digit number between 00 and 99 (or WAITING...)",
    }
  }
  const num = parseInt(trimmed, 10)
  if (num < 0 || num > 99) {
    return { valid: false, normalized: "", error: "Result number must be between 00 and 99" }
  }
  return { valid: true, normalized: trimmed.padStart(2, "0") }
}
