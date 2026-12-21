import { connection } from 'next/server'

import Arrow from '@/components/Arrow'
import Knot from '@/components/knot/Knot'
import ProjectExplorer from '@/components/projects/ProjectExplorer'
import DailyQuote from '@/components/quotes/DailyQuote'
import { quoteDay } from '@/components/quotes/selection'
import { EXPERIENCE } from '@/data/experience'
import { SITE_EMAIL, SITE_GITHUB, SITE_LINKEDIN } from '@/lib/constants'

export default async function Home() {
  await connection()
  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <header className="site-header" id="top">
        <a className="brand" href="#top" aria-label="Eshan Khan, home">
          EK
        </a>
        <nav aria-label="Primary navigation">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="content">
        <section className="hero">
          <div className="hero-copy">
            <h1>Eshan Khan</h1>
            <p className="hero-intro">
              Computer Science + Mathematics <br />
              at the University of Maryland.
            </p>
            <a className="text-link" href="#work">
              Selected work <Arrow direction="down" />
            </a>
          </div>
          <Knot />
        </section>

        <DailyQuote initialDay={quoteDay()} />

        <section className="work" id="work">
          <h2>Selected work</h2>
          <ProjectExplorer />
        </section>

        <section className="experience" id="experience">
          <h2>Experience</h2>
          {EXPERIENCE.map(item => (
            <div className="experience-row" key={item.company}>
              <strong>{item.company}</strong>
              <span>{item.role}</span>
              <time>{item.years}</time>
            </div>
          ))}
        </section>

        <section className="contact" id="contact">
          <h2>Contact</h2>
          <div className="contact-links">
            <a href={`mailto:${SITE_EMAIL}`}>
              Email <Arrow />
            </a>
            <a href={SITE_GITHUB} target="_blank" rel="noreferrer">
              GitHub <Arrow />
            </a>
            <a href={SITE_LINKEDIN} target="_blank" rel="noreferrer">
              LinkedIn <Arrow />
            </a>
          </div>
        </section>
      </main>

      <footer>
        <span>Eshan Khan</span>
        <a href="#top">
          Back to top <Arrow direction="up" />
        </a>
      </footer>
    </>
  )
}
