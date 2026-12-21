import { expect, test, type Page } from '@playwright/test'

import {
  quoteDay,
  quoteForDay,
  quotes,
  shuffleQuotes,
  type Quote,
} from '../src/components/quotes/selection'

test('New York dates advance at midnight across both DST transitions', () => {
  for (const [date, hours] of [
    ['2026-03-08T00:00:00-05:00', 23],
    ['2026-11-01T00:00:00-04:00', 25],
  ] as const) {
    const start = Date.parse(date)
    const end = start + hours * 3_600_000
    const day = Date.parse(date.slice(0, 10)) / 86_400_000
    expect(quoteDay(start - 1)).toBe(day - 1)
    expect(quoteDay(start)).toBe(day)
    expect(quoteDay(end - 1)).toBe(day)
    expect(quoteDay(end)).toBe(day + 1)
  }
})

test('quotes have unique text, an author and an HTTPS source', () => {
  expect(new Set(quotes.map(quote => quote.text)).size).toBe(quotes.length)
  for (const { text, author, source } of quotes) {
    expect(text.trim()).toBeTruthy()
    expect(author.trim()).toBeTruthy()
    expect(new URL(source).protocol).toBe('https:')
  }
})

test('daily selections are deterministic and never repeat on consecutive days', () => {
  const start = quoteDay(Date.parse('2026-01-01T12:00:00Z'))
  const series = () => Array.from({ length: 366 }, (_, i) => quoteForDay(start + i).text)
  const days = series()
  expect(series()).toEqual(days)
  expect(days.some((text, i) => text === days[i + 1])).toBe(false)
})

test('shuffle covers the whole collection and avoids repeats across cycles', () => {
  const today = quotes[0]
  let history: Quote[] = []
  for (let cycle = 0; cycle < 2; cycle++) {
    for (let i = 1; i < quotes.length; i++) {
      const previous = history.at(-1)
      history = shuffleQuotes(today, history, cycle ? 0.999999 : 0)
      expect(history.at(-1)).not.toBe(previous)
    }
    expect(new Set(history)).toEqual(new Set(quotes.slice(1)))
  }
})

test.use({ timezoneId: 'Asia/Tokyo' })

async function checkQuote(page: Page, { text, author, source }: Quote) {
  const section = page.getByRole('region', { name: 'Quote of the day' })
  await expect(section.locator('blockquote')).toHaveText(`“${text}”`)
  await expect(section.locator('blockquote')).toHaveAttribute('cite', source)
  await expect(section.locator('cite a')).toHaveText(author)
  await expect(section.locator('cite a')).toHaveAttribute('href', source)
}

test('shuffle shows fresh sourced quotes until reset or reload', async ({ page }) => {
  const now = Date.parse('2026-06-10T16:00:00Z')
  const daily = quoteForDay(quoteDay(now))
  await page.clock.setFixedTime(now)
  await page.goto('/')
  const shuffle = page.getByRole('button', { name: 'Shuffle', exact: true })
  const back = page.getByRole('button', { name: 'Back to today', exact: true })
  const blockquote = page.getByRole('blockquote')
  await checkQuote(page, daily)
  await expect(shuffle).toBeVisible()
  await expect(back).toBeHidden()

  const seen = new Set<string>([daily.text])
  let previous = daily
  for (let i = 0; i < 5; i++) {
    await shuffle.click()
    await expect(back).toBeVisible()
    await expect(blockquote).not.toHaveText(`“${previous.text}”`)
    const current = await blockquote.textContent()
    const quote = quotes.find(q => `“${q.text}”` === current)
    if (!quote) throw new Error(`Unknown quote: ${current}`)
    await checkQuote(page, quote)
    expect(seen.has(quote.text)).toBe(false)
    seen.add(quote.text)
    previous = quote
  }

  await back.click()
  await expect(shuffle).toBeFocused()
  await checkQuote(page, daily)
  await expect(back).toBeHidden()
  await shuffle.click()
  await expect(back).toBeVisible()
  await page.reload()
  await checkQuote(page, daily)
  await expect(back).toBeHidden()
})

test('New York midnight restores the new daily quote even after shuffling', async ({ page }) => {
  const midnight = Date.parse('2026-03-09T04:00:00Z')
  const today = quoteDay(midnight)
  const back = page.getByRole('button', { name: 'Back to today', exact: true })
  await page.clock.install({ time: midnight - 60_000 })
  await page.goto('/')
  await checkQuote(page, quoteForDay(today - 1))
  await page.getByRole('button', { name: 'Shuffle', exact: true }).click()
  await expect(back).toBeVisible()
  await page.clock.pauseAt(midnight - 1)
  await expect(back).toBeVisible()
  await page.clock.runFor(1)
  await checkQuote(page, quoteForDay(today))
  await expect(back).toBeHidden()
  await page.clock.resume()
  await page.reload()
  await checkQuote(page, quoteForDay(today))
})
