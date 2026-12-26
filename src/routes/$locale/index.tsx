import { createFileRoute, Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { formatDate, isLocale, SITE } from '#/i18n'
import { LocaleSwitch } from '#/kit/LocaleSwitch'
import { POSTS } from '#/posts'

export const Route = createFileRoute('/$locale/')({
  head: ({ params }) => {
    const site = SITE[isLocale(params.locale) ? params.locale : 'en']
    return {
      meta: [
        { title: site.blog },
        { name: 'description', content: site.tagline },
        { name: 'theme-color', content: '#ffc21a' },
      ],
    }
  },
  component: Home,
})

function Home() {
  const { locale } = Route.useRouteContext()
  const site = SITE[locale]
  return (
    <div className="home">
      <header className="masthead">
        <LocaleSwitch className="masthead-lang" />
        <h1>{site.blog}</h1>
        <p>{site.tagline}</p>
      </header>
      <main>
        {POSTS.map(({ meta, Cover }) => (
          <Link
            key={meta.slug}
            to="/$locale/$slug"
            params={{ locale, slug: meta.slug }}
            className="band"
            style={
              {
                '--band': meta.band.background,
                '--band-ink': meta.band.ink,
                '--band-accent': meta.band.accent,
              } as CSSProperties
            }
          >
            <div className="band-text">
              <time dateTime={meta.date}>{formatDate(meta.date, locale)}</time>
              <h2>{meta.text[locale].title}</h2>
              <p>{meta.text[locale].summary}</p>
              <span className="band-open">{site.open}</span>
            </div>
            <div className="band-cover">
              <Cover />
            </div>
          </Link>
        ))}
      </main>
      <footer className="foot">
        <a href="https://github.com/mi3lix9">
          <bdi>@mi3lix9</bdi>
        </a>
        <a href="https://github.com/mi3lix9/mighty-blog">{site.source}</a>
      </footer>
    </div>
  )
}
