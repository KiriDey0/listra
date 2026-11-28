import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const base = process.env.BASE_URL ?? 'http://localhost:4173'
const executablePath = process.env.CHROMIUM_PATH || undefined
const browser = await chromium.launch({ executablePath })

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await page.goto(base)
  await page.getByRole('button', { name: 'Показать перевод' }).click()
  await page.getByText('виолончель', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Следующая карточка' }).click()
  await page.getByText('sheet music', { exact: true }).waitFor()

  await page.getByRole('link', { name: 'Перенести из Quizlet' }).click()
  const dialog = page.getByRole('dialog', { name: 'Перенос из Quizlet' })
  await dialog.getByLabel('Текст из Quizlet').fill('cello\tвиолончель\nwoodwind')
  await dialog.getByRole('alert').waitFor()
  assert(await dialog.getByRole('button', { name: 'Добавить в набор' }).isDisabled())

  await dialog.getByLabel('Или выбери текстовый файл').setInputFiles({
    name: 'quizlet.tsv',
    mimeType: 'text/tab-separated-values',
    buffer: Buffer.from('\uFEFFcello\tвиолончель\r\nsheet music\tноты'),
  })
  await dialog.getByText('Предпросмотр · 2 из 2').waitFor()
  await dialog.getByRole('button', { name: 'Добавить в набор' }).click()
  await dialog.waitFor({ state: 'hidden' })
  await page.getByRole('textbox', { name: 'Название набора' }).fill('Музыка')
  await page.getByRole('button', { name: 'Сохранить набор' }).click()
  await page.getByRole('heading', { name: 'Музыка' }).waitFor()
  await page.getByText('виолончель', { exact: true }).waitFor()
  await page.reload()
  await page.getByText('ноты', { exact: true }).waitFor()
  await page.getByRole('link', { name: /Flashcards/ }).click()
  await page.waitForURL('**/flashcards')
  await page.getByText('cello', { exact: true }).first().waitFor()
  console.log('PASS: mobile demo, partial row validation, UTF-8 file import, persistent set, and study mode')
} finally {
  await browser.close()
}
