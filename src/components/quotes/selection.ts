import { COMPUTING_QUOTES } from '@/data/quotes/computing'
import { FINANCE_QUOTES } from '@/data/quotes/finance'
import { IDEAS_QUOTES } from '@/data/quotes/ideas'
import { MATH_QUOTES } from '@/data/quotes/math'
import { SCIENCE_QUOTES } from '@/data/quotes/science'

export type Quote = { readonly text: string; readonly author: string; readonly source: string }

// The date seed selects by index. Group order is part of the schedule.
export const quotes: readonly Quote[] = [
  ...COMPUTING_QUOTES,
  ...MATH_QUOTES,
  ...FINANCE_QUOTES,
  ...SCIENCE_QUOTES,
  ...IDEAS_QUOTES,
]

const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/New_York' })

export function quoteDay(now = Date.now()) {
  // Treat the local YYYY-MM-DD as UTC for arithmetic across 23/25-hour DST days.
  return Date.parse(calendar.format(now)) / 86_400_000
}

// MurmurHash3's 32-bit finalizer mixes consecutive day numbers into a stable
// pseudorandom draw. The seed is shared so refreshes and visitors agree.
function draw(day: number, size: number) {
  let x = day ^ 0x82f5c321
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b)
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35)
  return Math.floor((((x ^ (x >>> 16)) >>> 0) / 2 ** 32) * size)
}

export function quoteForDay(day: number) {
  // Even days draw freely. Odd days exclude both neighbors, so adjacent
  // quotes always differ without storing history or replaying earlier days.
  if (day % 2 === 0) return quotes[draw(day, quotes.length)]
  const previous = draw(day - 1, quotes.length)
  const next = draw(day + 1, quotes.length)
  const candidates = quotes.filter((_, i) => i !== previous && i !== next)
  return candidates[draw(day, candidates.length)]
}

// Reserve today's quote for the reset button. At the start of a new cycle,
// also exclude the last quote from the previous cycle for the first draw.
export function shuffleQuotes(today: Quote, history: readonly Quote[], random: number) {
  const seen = new Set(history.length === quotes.length - 1 ? [] : history)
  const previous = history.at(-1)
  const available = quotes.filter(q => q !== today && q !== previous && !seen.has(q))
  return [...seen, available[Math.floor(random * available.length)]]
}
