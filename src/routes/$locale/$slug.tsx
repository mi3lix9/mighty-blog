import { createFileRoute, notFound } from '@tanstack/react-router'
import { Suspense } from 'react'
import { isLocale } from '#/i18n'
import { findPost, loadCopy } from '#/posts'

export const Route = createFileRoute('/$locale/$slug')({
  loader: async ({ params }) => {
    if (!isLocale(params.locale) || !findPost(params.slug)) throw notFound()
    return { copy: await loadCopy(params.slug, params.locale) }
  },
  head: ({ params }) => {
    const post = findPost(params.slug)
    if (!post || !isLocale(params.locale)) return {}
    const { meta, styles } = post
    const { title, summary } = meta.text[params.locale]
    return {
      // `precedence` makes React wait for the styles before it shows the post.
      links: [{ rel: 'stylesheet', href: styles, precedence: 'post' }],
      meta: [
        { title: `${title} · Mighty Blog` },
        { name: 'description', content: summary },
        { property: 'og:title', content: title },
        { property: 'og:description', content: summary },
        { property: 'og:type', content: 'article' },
        { name: 'theme-color', content: meta.band.background },
      ],
    }
  },
  component: PostPage,
})

function PostPage() {
  const { slug } = Route.useParams()
  const { locale } = Route.useRouteContext()
  const { copy } = Route.useLoaderData()
  const post = findPost(slug)
  if (!post) return null
  return (
    <Suspense>
      <post.Body copy={copy} locale={locale} />
    </Suspense>
  )
}
