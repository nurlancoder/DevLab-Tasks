import { SCHEDULE } from '../data/clinic'

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function startOfDay(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  )
}

/** ISO-like key that is stable across time zones: "2026-12-01". */
export function toKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/**
 * Build a 6×7 calendar grid (Monday-first) for the given month.
 * Days outside the month are returned as `null` so they render as blanks.
 */
export function buildMonthGrid(year, month) {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7 // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = Array.from({ length: offset }, () => null)
  for (let day = 1; day <= daysInMonth; day++) cells.push(new Date(year, month, day))
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function isBookableDay(date, today = startOfDay(new Date())) {
  const last = new Date(today)
  last.setDate(last.getDate() + SCHEDULE.bookingWindowDays)
  return date >= today && date <= last && !SCHEDULE.closedWeekdays.includes(date.getDay())
}

export function formatTime(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** Small deterministic hash so "booked" slots look realistic but never change between renders. */
function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/**
 * Generate time slots for a day. A slot is unavailable when:
 *  - the appointment would end after closing time,
 *  - it is in the past (for today),
 *  - it is already "booked" (simulated).
 */
export function getSlots(date, staffId, durationMinutes, now = new Date()) {
  const { openHour, closeHour, slotMinutes } = SCHEDULE
  const slots = []
  const isToday = isSameDay(date, now)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  for (let start = openHour * 60; start < closeHour * 60; start += slotMinutes) {
    const end = start + durationMinutes
    const booked = hash(`${staffId}|${toKey(date)}|${start}`) % 100 < 28
    const past = isToday && start <= nowMinutes + 30
    const tooLate = end > closeHour * 60
    const isLunch = start >= 13 * 60 && start < 14 * 60
    slots.push({
      start,
      label: `${formatTime(start)} – ${formatTime(end)}`,
      period: start < 12 * 60 ? 'Morning' : start < 15 * 60 ? 'Afternoon' : 'Evening',
      available: !booked && !past && !tooLate && !isLunch,
    })
  }
  return slots
}

export const longDate = (date) =>
  date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export const monthLabel = (year, month) =>
  new Date(year, month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m} min`
  return m ? `${h} h ${m} min` : `${h} h`
}
