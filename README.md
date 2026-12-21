# Eshan Khan Portfolio

Next.js 16, TypeScript, and CSS portfolio.

## Development

```bash
npm install
npm run dev
```

Install the browser once with `npx playwright install chromium`, then run
`npm run verify` before deployment. Verification runs lint, the production build,
and the Playwright suite. `npm test` runs the tests against the existing build
and starts its own local server on port 3100.

## Where to make changes

- `src/app/page.tsx` assembles the homepage. Shared typography, navigation, and page layout live in `src/app/globals.css`.
- The interactive sections in `src/components/` each keep their React components and CSS module together. The knot separates pointer and animation handling from canvas rendering. The project explorer pairs each project’s `visual` key with a diagram in `projects/ProjectVisual.tsx`.
- `__tests__/` covers project previews, responsive layouts, motion preferences, quote selection, and midnight rollover.

## Content

- Experience: `src/data/experience.ts`
- Projects: `src/data/projects.ts`
- Contact and metadata: `src/lib/constants.ts`
- Sourced quotes are grouped by topic in `src/data/quotes/` and combined in `src/components/quotes/selection.ts`.

The daily quote changes at midnight in New York. A shared date seed keeps
visitors in sync. Odd dates in the day count exclude both neighboring picks,
so quotes can recur later but never on consecutive days. Changing the
collection or its order changes the schedule.
