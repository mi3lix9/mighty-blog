import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import japaneseFonts from '#/fonts/ja.css?url'
import { LANGUAGE, LOCALES, SITE } from '#/i18n'
import { readStored } from '#/kit/storage'
import { pickerHead } from '#/seo'

/** `/` sends people to their language. Without JavaScript it stays a language picker. */
export const Route = createFileRoute('/')({
  head: () => {
    const { meta, links } = pickerHead()
    return { meta, links: [{ rel: 'stylesheet', href: japaneseFonts }, ...links] }
  },
  component: Picker,
})

function Picker() {
  const navigate = useNavigate()
  useEffect(() => {
    const wanted = [readStored('locale'), ...navigator.languages.map((l) => l.slice(0, 2))]
    const locale = LOCALES.find((l) => l === wanted.find((w) => LOCALES.some((x) => x === w)))
    navigate({ to: '/$locale/', params: { locale: locale ?? 'en' }, replace: true })
  }, [navigate])

  return (
    <main className="picker">
      {LOCALES.map((locale) => (
        <Link key={locale} to="/$locale/" params={{ locale }} lang={locale} dir={LANGUAGE[locale].dir}>
          <strong>{SITE[locale].blog}</strong>
          {LANGUAGE[locale].name}
        </Link>
      ))}
    </main>
  )
}
