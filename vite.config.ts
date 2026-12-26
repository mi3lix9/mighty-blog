import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

export default defineConfig(({ command, mode }) => {
  const host = loadEnv(mode, process.cwd()).VITE_SITE_URL
  if (command === 'build' && !host)
    console.warn('VITE_SITE_URL is not set: no canonical links, share pictures or sitemap.')

  return {
    resolve: { tsconfigPaths: true },
    plugins: [
      // Every page is written as plain HTML at build time, so `dist/client` runs on any static host.
      tanstackStart({
        prerender: {
          enabled: true,
          crawlLinks: true,
          failOnError: true,
          // The first date on a page is its newest post, or the post itself. `/` only picks a language.
          onSuccess: ({ page, html }) => ({
            ...page,
            sitemap: { exclude: page.path === '/', lastmod: html.match(/<time datetime="([^"]+)"/i)?.[1] },
          }),
        },
        sitemap: { enabled: Boolean(host), host },
      }),
      viteReact(),
      robots(host),
    ],
  }
})

function robots(host?: string): Plugin {
  const sitemap = host ? `\nSitemap: ${new URL('/sitemap.xml', host)}\n` : ''
  return {
    name: 'robots-txt',
    applyToEnvironment: (environment) => environment.name === 'client',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n${sitemap}`,
      })
    },
  }
}
