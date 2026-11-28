import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = process.env.BASE_URL ?? 'http://localhost:4173'
const executablePath = process.env.CHROMIUM_PATH || undefined
const browser = await chromium.launch({ executablePath })
const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==', 'base64')

try {
  for (const width of [1440, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width === 320, isMobile: width === 320 })
    const problems = []
    page.on('pageerror', (error) => problems.push(error.message))
    const fit = async () => {
      const { viewport, content } = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }))
      assert(content <= viewport, `Horizontal overflow on ${page.url()}: ${content} > ${viewport}`)
    }
    await page.goto(base)
    await page.getByRole('heading', { level: 1 }).waitFor()
    await fit()
    await page.getByRole('link', { name: 'Открыть библиотеку' }).click()
    await page.getByRole('heading', { name: 'Your sets' }).waitFor()
    await fit()

    async function create(title, words, withImage = false) {
      await page.goto(`${base}/create`)
      await page.getByLabel('Set title').fill(title)
      for (const [index, [term, definition]] of words.entries()) {
        await page.getByLabel(`Term ${index + 1}`, { exact: true }).fill(term)
        await page.getByLabel(`Definition ${index + 1}`, { exact: true }).fill(definition)
      }
      if (withImage) {
        await page.getByRole('button', { name: 'Add image' }).first().click()
        const dialog = page.getByRole('dialog', { name: 'Card image' })
        await dialog.locator('input[type=file]').setInputFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: image })
        await dialog.waitFor({ state: 'hidden' })
        await page.locator('img[src^="data:image/png"]').waitFor()
      }
      await fit()
      await page.getByRole('button', { name: 'Create set', exact: true }).click()
      await page.getByRole('heading', { name: title }).waitFor()
      return page.url()
    }

    const first = await create('Strings', [['cello', 'виолончель'], ['violin', 'скрипка']], true)
    await create('Woodwinds', [['flute', 'флейта'], ['clarinet', 'кларнет']])
    await page.goto(first)
    await page.getByRole('heading', { name: 'Strings' }).waitFor()
    await fit()
    const picture = page.locator('img[src^="data:image/png"]')
    await picture.waitFor()
    assert.equal(await picture.evaluate((img) => img.naturalWidth), 1)
    await page.getByRole('link', { name: /Flashcards/ }).click()
    await page.getByRole('button', { name: 'Show definition' }).click()
    await page.getByRole('button', { name: 'Show term' }).waitFor()
    await picture.waitFor()

    await page.goto(first)
    await page.getByRole('button', { name: 'More options' }).click()
    await page.getByRole('menuitem', { name: 'Combine sets' }).click()
    await page.getByLabel('New set title').fill('Orchestra')
    await page.getByRole('searchbox', { name: 'Find a set' }).fill('Woodwinds')
    await page.getByText('Woodwinds · 2 cards', { exact: true }).click()
    await page.getByText('4 cards', { exact: true }).waitFor()
    await fit()
    await page.getByRole('button', { name: 'Create combined set' }).click()
    await page.getByRole('heading', { name: 'Orchestra' }).waitFor()
    await page.getByText('флейта', { exact: true }).waitFor()
    await picture.waitFor()
    await fit()

    await page.getByRole('button', { name: 'More options' }).click()
    await page.getByRole('menuitem', { name: 'Print set' }).click()
    await page.getByRole('radio', { name: 'Cut-out cards' }).click()
    await page.emulateMedia({ media: 'print' })
    assert(!await page.getByRole('button', { name: 'Print / Save PDF' }).isVisible())
    assert.equal(await page.locator('.listra-print-sheet li').count(), 4)
    await picture.waitFor()
    await fit()
    assert.deepEqual(problems, [])
    console.log(`PASS ${width}px: Orbit navigation, image upload, study, combination and print layout`)
    await page.close()
  }
} finally {
  await browser.close()
}
