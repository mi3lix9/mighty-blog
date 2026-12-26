import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

/**
 * bun share-images: photographs the home page into the pictures shown when a link is shared.
 * Needs Chrome and a running blog, by default the one from `bun dev`.
 */
const site = process.argv[2] ?? 'http://localhost:3000'
const src = join(import.meta.dirname, '../src')
const slugs = readdirSync(join(src, 'posts'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

const browser = process.env.QA_BROWSER
  ? await chromium.connectOverCDP(process.env.QA_BROWSER)
  : await chromium.launch({ channel: 'chrome' })
const context = await browser.newContext({
  viewport: { width: 1200, height: 630 },
  reducedMotion: 'reduce',
})

for (const locale of ['en', 'ar', 'ja']) {
  const page = await context.newPage()
  await page.goto(`${site}/${locale}/`, { waitUntil: 'networkidle' })
  await page.addStyleTag({
    content: `
      .masthead-lang, .band-open { display: none }
      .masthead { height: 630px; display: grid; align-content: center }
      .band { height: 630px }`,
  })
  const picture = (folder: string) => ({
    path: join(src, folder, 'share', `${locale}.jpg`),
    type: 'jpeg' as const,
    quality: 88,
  })
  await page.screenshot(picture(''))
  for (const slug of slugs)
    await page.locator(`.band[href="/${locale}/${slug}/"]`).screenshot(picture(`posts/${slug}`))
  await page.close()
}
await context.close()
await browser.close()
