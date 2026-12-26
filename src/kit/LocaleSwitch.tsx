import { Link, useParams } from '@tanstack/react-router'
import { LANGUAGE, LOCALES, SITE } from '#/i18n'
import { store } from './storage'

/** Links to this same page in the other languages. */
export function LocaleSwitch({ className }: { className?: string }) {
  const { locale: current = 'en', slug } = useParams({ strict: false })
  const label = SITE[LOCALES.find((l) => l === current) ?? 'en'].language
  return (
    <nav aria-label={label} className={className}>
      {LOCALES.map((locale) => {
        const shared = {
          lang: locale,
          hrefLang: locale,
          'aria-label': LANGUAGE[locale].name,
          'aria-current': locale === current ? ('true' as const) : undefined,
          onClick: () => store('locale', locale),
          children: LANGUAGE[locale].short,
        }
        return slug ? (
          <Link key={locale} to="/$locale/$slug/" params={{ locale, slug }} {...shared} />
        ) : (
          <Link key={locale} to="/$locale/" params={{ locale }} {...shared} />
        )
      })}
    </nav>
  )
}
