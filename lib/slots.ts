// 10-minute call slots for /book. All times are IST (UTC+5:30); slots are returned as UTC ISO strings.
// Mon-Sat 4:30 PM - 9:00 PM, Sun 11:00 AM - 8:00 PM, 24 hours minimum notice.
export const SLOT_MIN = 10
export const NOTICE_HOURS = 24
export const DAYS_AHEAD = 14
const IST_MS = 330 * 60 * 1000

/** [startMinute, endMinute) of the IST day; day 0 = Sunday. */
export function windowFor(dow: number): [number, number] {
  return dow === 0 ? [11 * 60, 20 * 60] : [16 * 60 + 30, 21 * 60]
}

export type Day = { key: string; label: string; slots: string[] }

/** All bookable slots from now+24h for the next DAYS_AHEAD days, grouped by IST day. */
export function buildDays(now = new Date(), taken: Set<string> = new Set()): Day[] {
  const earliest = now.getTime() + NOTICE_HOURS * 3600 * 1000
  const istNow = new Date(now.getTime() + IST_MS)
  const days: Day[] = []
  for (let d = 0; d <= DAYS_AHEAD; d++) {
    // midnight IST of day d, expressed in UTC ms
    const y = istNow.getUTCFullYear(), m = istNow.getUTCMonth(), date = istNow.getUTCDate() + d
    const midnightUtc = Date.UTC(y, m, date) - IST_MS
    const dayIst = new Date(midnightUtc + IST_MS)
    const dow = dayIst.getUTCDay()
    const [s, e] = windowFor(dow)
    const slots: string[] = []
    for (let t = s; t + SLOT_MIN <= e; t += SLOT_MIN) {
      const at = midnightUtc + t * 60000
      if (at < earliest) continue
      const iso = new Date(at).toISOString()
      if (!taken.has(iso)) slots.push(iso)
    }
    if (!slots.length) continue
    days.push({
      key: dayIst.toISOString().slice(0, 10),
      label: dayIst.toLocaleDateString('en-IN', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }),
      slots,
    })
  }
  return days
}

/** True when iso is a valid slot start that is still bookable. */
export function isValidSlot(iso: string, now = new Date()): boolean {
  const t = Date.parse(iso)
  if (!Number.isFinite(t)) return false
  if (new Date(t).toISOString() !== iso) return false
  if (t < now.getTime() + NOTICE_HOURS * 3600 * 1000) return false
  if (t > now.getTime() + (DAYS_AHEAD + 1) * 86400000) return false
  const ist = new Date(t + IST_MS)
  const minute = ist.getUTCHours() * 60 + ist.getUTCMinutes()
  if (minute % SLOT_MIN !== 0 || ist.getUTCSeconds() !== 0) return false
  const [s, e] = windowFor(ist.getUTCDay())
  return minute >= s && minute + SLOT_MIN <= e
}

export function istTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true })
}
export function istDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true })
}
