'use client'

import { useRef, useState, useSyncExternalStore } from 'react'

import Arrow from '@/components/Arrow'
import { useHydrated } from '@/components/useHydrated'

import styles from './DailyQuote.module.css'
import { quoteDay, quoteForDay, shuffleQuotes, type Quote } from './selection'

const HOUR_MS = 3_600_000

function subscribeToQuoteDay(onChange: () => void) {
  let timer: number
  function sync() {
    window.clearTimeout(timer)
    onChange()
    // New York midnight is always on a UTC hour, including on DST weekends.
    timer = window.setTimeout(sync, HOUR_MS - (Date.now() % HOUR_MS))
  }
  sync()
  document.addEventListener('visibilitychange', sync)
  window.addEventListener('pageshow', sync)
  return () => {
    window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', sync)
    window.removeEventListener('pageshow', sync)
  }
}

export default function DailyQuote({ initialDay }: { initialDay: number }) {
  const day = useSyncExternalStore(subscribeToQuoteDay, quoteDay, () => initialDay)
  // A new calendar day starts a fresh deck, including in an already-open tab.
  return <QuotePicker key={day} day={day} />
}

function QuotePicker({ day }: { day: number }) {
  const ready = useHydrated()
  const today = quoteForDay(day)
  const shuffleButton = useRef<HTMLButtonElement>(null)
  const [history, setHistory] = useState<Quote[]>([])
  const current = history.at(-1) ?? today

  function shuffle() {
    const random = Math.random()
    setHistory(previous => shuffleQuotes(today, previous, random))
  }

  function reset() {
    setHistory([])
    shuffleButton.current?.focus({ preventScroll: true })
  }

  return (
    <section className={styles.quote} aria-label="Quote of the day">
      <div className={styles.controls}>
        {current === today ? (
          <h2>Quote of the day</h2>
        ) : (
          <button type="button" onClick={reset}>
            Back to today
          </button>
        )}
        <button type="button" ref={shuffleButton} disabled={!ready} onClick={shuffle}>
          <svg
            viewBox="0 0 20 20"
            width="17"
            height="17"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            aria-hidden="true"
          >
            <path d="M2 5h1.5c5 0 7 10 12 10H18m-3-3 3 3-3 3M2 15h1.5c1.7 0 3.2-1.3 4.4-2.8m4.2-4.4C13.3 6.3 14.3 5 16 5h2m-3-3 3 3-3 3" />
          </svg>
          Shuffle
        </button>
      </div>
      <figure aria-live="polite" aria-atomic="true">
        <blockquote cite={current.source}>“{current.text}”</blockquote>
        <figcaption>
          <cite>
            <a href={current.source} target="_blank" rel="noreferrer">
              {current.author} <Arrow />
            </a>
          </cite>
        </figcaption>
      </figure>
    </section>
  )
}
