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
  const picture = (folder: string) => ({
    path: join(src, folder, 'share', `${locale}.jpg`),
    type: 'jpeg' as const,
    quality: 88,
  })
  // The demos and the 3D model need a moment to settle on their last frame.
  await page.waitForTimeout(1500)
  await page.screenshot(picture(''))

  // A post's picture is its own screen, without the list beside it.
  await page.addStyleTag({
    content: `
      .home { display: block }
      .side, .reel-body footer { display: none }
      .reel-body { max-width: none }`,
  })
  for (const slug of slugs) {
    const reel = page.locator(`#${slug}`)
    await reel.scrollIntoViewIfNeeded()
    await page.waitForTimeout(3000)
    await reel.screenshot(picture(`posts/${slug}`))
  }
  await page.close()
}
await context.close()
await browser.close()
