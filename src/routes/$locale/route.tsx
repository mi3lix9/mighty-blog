import { createFileRoute, notFound, Outlet } from '@tanstack/react-router'
import japaneseFonts from '#/fonts/ja.css?url'
import { isLocale } from '#/i18n'

export const Route = createFileRoute('/$locale')({
  beforeLoad: ({ params }) => {
    if (!isLocale(params.locale)) throw notFound()
    return { locale: params.locale }
  },
  head: ({ params }) => ({
    links: params.locale === 'ja' ? [{ rel: 'stylesheet', href: japaneseFonts }] : [],
  }),
  component: Outlet,
})
