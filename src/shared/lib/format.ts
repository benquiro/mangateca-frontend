// Money and date formatting for the whole app (es-CL). Specified in docs/componentes.md.
const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})
const decimal = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 1 })
const dateParts = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** `8990` → `$8.990` (no decimals, dot as thousands separator). */
export function formatClp(amount: number) {
  return clp.format(amount).replace(/\s/g, '')
}

/** Short amounts for chart axes: `225000` → `$225 mil`, `4500000` → `$4,5 M`. */
export function formatClpCompact(amount: number) {
  const abs = Math.abs(amount)
  if (abs >= 1_000_000) return `$${decimal.format(amount / 1_000_000)} M`
  if (abs >= 1_000) return `$${decimal.format(amount / 1_000)} mil`
  return formatClp(amount)
}

/** Dates from the API are `yyyy-MM-dd` (a calendar day) or a full ISO instant. */
function toDate(value: string | Date) {
  if (value instanceof Date) return value
  // A bare day is parsed as local time: `new Date('2026-11-16')` would be UTC and show the day before.
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : new Date(value)
}

function parts(value: string | Date) {
  const result = { day: '', month: '', year: '', hour: '', minute: '' }
  for (const { type, value: text } of dateParts.formatToParts(toDate(value))) {
    if (type in result) result[type as keyof typeof result] = text
  }
  return { ...result, month: `${result.month}.` }
}

/** `2026-11-16` → `16 nov. 2026` */
export function formatDate(value: string | Date) {
  const { day, month, year } = parts(value)
  return `${day} ${month} ${year}`
}

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

/** `hoy`, `ayer` or `2 nov.`: when something last happened, by calendar day in the visitor's time zone. */
export function formatRecentDay(value: string | Date, now = new Date()) {
  const date = toDate(value)
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000)
  if (days === 0) return 'hoy'
  if (days === 1) return 'ayer'
  const { day, month } = parts(date)
  return `${day} ${month}`
}

/** `2026-12-12` → `12 de dic.` */
export function formatDayMonth(value: string | Date) {
  const { day, month } = parts(value)
  return `${day} de ${month}`
}

/** `2026-11-16T17:30:00Z` → `16 nov. 2026, 14:30` (visitor's time zone, 24 hours) */
export function formatDateTime(value: string | Date) {
  return `${formatDate(value)}, ${formatTime(value)}`
}

/** `2026-11-16T14:30:00` → `14:30` */
export function formatTime(value: string | Date) {
  const { hour, minute } = parts(value)
  return `${hour}:${minute}`
}

/** `pluralize(2, 'unidad', 'unidades')` → `2 unidades`; one takes the singular. */
export function pluralize(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

const integer = new Intl.NumberFormat('es-CL', { useGrouping: 'always', maximumFractionDigits: 0 })

/** `1234` → `1.234` (thousands dot, also for four digits). */
export function formatNumber(value: number) {
  return integer.format(value)
}

const rating = new Intl.NumberFormat('es-CL', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

/** `4.8` → `4,8` (one decimal, comma). */
export function formatRating(value: number) {
  return rating.format(value)
}

/** Seconds as the countdown shows them: `1781` → `29:41`. */
export function formatCountdown(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** The short reference customers see for an order: `#` and the first 8 characters of its id, `#3B74B152`. */
export function formatOrderRef(id: string) {
  return `#${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`
}
