import { expect, test, type Page } from '@playwright/test'

async function openKnot(page: Page) {
  await page.goto('/')
  const button = page.getByRole('button', { name: 'Change knot' })
  const canvas = button.locator('canvas')
  await expect(canvas).toBeInViewport()
  await expect(button).toHaveAccessibleDescription(/trefoil/i)

  // Compare rendered pixels across frames without a device-specific screenshot baseline.
  const frame = () =>
    canvas.evaluate((el: HTMLCanvasElement) => {
      const { data } = el.getContext('2d')!.getImageData(0, 0, el.width, el.height)
      let hash = 0
      for (let i = 0; i < data.length; i += 4) hash = (hash * 31 + data[i] + data[i + 3]) | 0
      return hash
    })

  await expect.poll(frame).not.toBe(0)
  return { button, frame }
}

async function holdKnot(page: Page) {
  const knot = await openKnot(page)
  const { x, y, width, height } = (await knot.button.boundingBox())!
  await page.mouse.move(x + width * 0.4, y + height * 0.4)
  await page.mouse.down()
  const drag = () => page.mouse.move(x + width * 0.7, y + height * 0.6, { steps: 6 })
  return { ...knot, drag }
}

test('dragging changes the animated knot beyond its idle motion', async ({ page }) => {
  const start = Date.parse('2026-06-10T16:00:00Z')
  await page.clock.install({ time: start })
  await page.clock.pauseAt(start + 1000)

  // Compare two fresh canvases at the same animation time, both with the pointer down.
  const still = await holdKnot(page)
  const initial = await still.frame()
  await page.clock.runFor(160)
  const baseline = await still.frame()
  expect(baseline).not.toBe(initial)
  await page.mouse.up()

  const { button, frame, drag } = await holdKnot(page)
  expect(await frame()).toBe(initial)
  await drag()
  await page.clock.runFor(160)
  expect(await frame()).not.toBe(baseline)
  await page.mouse.up()
  await expect(button).toHaveAccessibleDescription(/trefoil/i)
  const released = await frame()
  await page.clock.runFor(160)
  expect(await frame()).not.toBe(released)
  await page.clock.resume()
  await button.click()
  await expect(button).toHaveAccessibleDescription(/cinquefoil/i)
})

test('reduced motion tilts only during a drag and skips idle redraws', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const { button, frame, drag } = await holdKnot(page)
  const initial = await frame()
  await page.evaluate(async () => {
    for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame)
  })
  expect(await frame()).toBe(initial)
  await drag()
  expect(await frame()).not.toBe(initial)
  await page.mouse.up()
  await expect.poll(frame).toBe(initial)
  await expect(button).toHaveAccessibleDescription(/trefoil/i)

  // A redundant redraw has identical pixels, so count canvas clears on pointer exit.
  const clears = await button.locator('canvas').evaluateHandle((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d')!
    const clear = ctx.clearRect.bind(ctx)
    const calls = { count: 0 }
    ctx.clearRect = (...args) => {
      calls.count++
      clear(...args)
    }
    return calls
  })
  await page.mouse.move(0, 0)
  expect(await clears.jsonValue()).toEqual({ count: 0 })
  await button.click()
  await expect(button).toHaveAccessibleDescription(/cinquefoil/i)
})

test.describe('touch and keyboard', () => {
  test.use({ reducedMotion: 'reduce', hasTouch: true, viewport: { width: 390, height: 844 } })

  test('tapping and pressing Enter cycle through all three knots', async ({ page }) => {
    const { button, frame } = await openKnot(page)
    await expect(button).toHaveAccessibleDescription(/tap to change/i)
    const trefoil = await frame()
    await button.tap()
    await expect(button).toHaveAccessibleDescription(/cinquefoil/i)
    await expect.poll(frame).not.toBe(trefoil)

    const cinquefoil = await frame()
    await button.press('Enter')
    await expect(button).toHaveAccessibleDescription(/figure[- ]eight/i)
    await expect(button).toHaveAccessibleDescription(/enter to change/i)
    await expect.poll(frame).not.toBe(cinquefoil)

    await button.press('Enter')
    await expect(button).toHaveAccessibleDescription(/trefoil/i)
    await expect.poll(frame).toBe(trefoil)
  })
})
