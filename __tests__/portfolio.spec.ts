import { expect, test, type Page } from '@playwright/test'

import { PORTFOLIO_PROJECTS as projects } from '../src/data/projects'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Eshan Khan', exact: true })).toBeVisible()
})

async function checkProjectLinks(page: Page) {
  for (const { name, label, href } of projects) {
    const link = page.getByRole('link', { name })
    if (href) {
      await expect(link).toHaveAttribute('href', href)
      await expect(link).toContainText(label)
    } else {
      await expect(link).toHaveCount(0)
    }
  }
}

test('desktop previews follow hover, keyboard focus and Palette selection', async ({ page }) => {
  await checkProjectLinks(page)
  const preview = page.locator('#work figcaption')
  await expect(preview).toBeVisible()
  await expect(preview).toContainText(projects[0].detail)
  const diagram = page.locator('#work figure [data-active]')
  await expect(diagram.locator('svg')).toBeVisible()
  // An empty SVG still has a layout box if its referenced paths are missing.
  for (const drawing of await page.locator('#work figure use').all()) {
    expect(await drawing.evaluate((el: SVGUseElement) => el.getBBox().width)).toBeGreaterThan(0)
  }

  await page.getByRole('link', { name: /Flowtime/ }).hover()
  await expect(preview).toContainText('A focus timer')

  const palette = page.getByRole('button', { name: 'Preview Palette', exact: true })
  await expect(palette).not.toHaveAttribute('aria-pressed')
  await palette.click()
  await expect(preview).toContainText('On-device assistance')

  await page.getByRole('link', { name: projects[0].name }).focus()
  await expect(preview).toContainText(projects[0].detail)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: projects[1].name })).toBeFocused()
  await expect(preview).toContainText(projects[1].detail)
  await expect(preview).toContainText(projects[1].proof)

  // The selected diagram should still match focus once scrolling and fades finish.
  await expect(page.locator(`[data-visual="${projects[1].visual}"]`)).toHaveCSS('opacity', '1')
  await expect(page.locator('#work figure svg')).toHaveCount(projects.length)
  await expect(diagram).toHaveAttribute('data-visual', projects[1].visual)
  await expect(page.locator(`[data-visual="${projects[0].visual}"]`)).toHaveCSS('opacity', '0')
})

async function checkInlineProjects(page: Page) {
  await checkProjectLinks(page)
  await expect(page.locator('#work figcaption')).toBeHidden()
  await expect(page.locator('#work li svg[viewBox="0 0 800 440"]:visible')).toHaveCount(
    projects.length
  )
  await expect(page.getByRole('button', { name: /Palette/ })).toHaveCount(0)
  const details = page.locator('#work li p:visible')
  await expect(details).toHaveCount(projects.length)
  await expect(details).toContainText(projects.map(project => project.detail))
  await expect(details).toContainText(projects.map(project => project.proof))
}

test('narrow screens show inline details through the tablet breakpoint', async ({ page }) => {
  for (const width of [390, 1024]) {
    await page.setViewportSize({ width, height: 844 })
    await checkInlineProjects(page)
  }
  await page.setViewportSize({ width: 1025, height: 844 })
  await expect(page.locator('#work figcaption')).toBeVisible()
  await expect(page.locator('#work li p:visible')).toHaveCount(0)
})

test('short desktop windows and landscape print show every description', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 420 })
  await checkInlineProjects(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.locator('#work figcaption')).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await checkInlineProjects(page)
})

test('the focused skip link stays above the mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  const { x, y, width, height } = (await skip.boundingBox())!
  await page.mouse.move(x + width - 10, y + height / 2)
  await page.mouse.down()
  await expect(skip).toBeInViewport()
  await page.mouse.up()
  await expect(page).toHaveURL(/#content$/)
})

async function checkStaticPage(page: Page) {
  await checkInlineProjects(page)
  await expect(page.getByRole('blockquote')).not.toBeEmpty()
  await expect(page.locator('cite a')).toHaveAttribute('href', /^https:\/\//)
  await expect(page.getByRole('button')).toHaveCount(0)
  await expect(page.locator('.hero > div:has(canvas)')).toHaveCSS('background-image', /trefoil/)
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('preserves the quote and project details', async ({ page }) => {
    await checkStaticPage(page)
  })
})

test('failed script downloads leave a readable page', async ({ page }) => {
  await page.route('**/*.js*', route => route.abort())
  await page.reload()
  await checkStaticPage(page)
})

test.describe('wide touch screens', () => {
  test.use({ hasTouch: true, viewport: { width: 1440, height: 900 } })
  test('show inline details without requiring hover', async ({ page }) => {
    await checkInlineProjects(page)
  })
})

test('reduced motion keeps previews usable without animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  await page.getByRole('link', { name: projects[1].name }).focus()
  await expect(page.locator('#work figcaption')).toContainText(projects[1].detail)
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0)
})

test('the page fits all supported widths', async ({ page }) => {
  for (const width of [320, 390, 900, 901, 950, 1024, 1025, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await expect
      .poll(
        () =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= document.documentElement.clientWidth
          ),
        { message: `Horizontal overflow at ${width}px` }
      )
      .toBe(true)
  }
})
