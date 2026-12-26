import { createRootRoute, HeadContent, Scripts, useParams } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import baseFonts from '#/fonts/base.css?url'
import { isLocale, LANGUAGE, SITE } from '#/i18n'
import styles from '#/styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: SITE.en.name },
    ],
    links: [
      { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' },
      { rel: 'stylesheet', href: baseFonts },
      { rel: 'stylesheet', href: styles },
    ],
  }),
  shellComponent: Shell,
})

function Shell({ children }: { children: ReactNode }) {
  const { locale = 'en' } = useParams({ strict: false })
  const lang = isLocale(locale) ? locale : 'en'
  return (
    <html lang={lang} dir={LANGUAGE[lang].dir}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
