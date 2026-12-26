import { createFileRoute, notFound } from '@tanstack/react-router'
import { Suspense } from 'react'
import { isLocale } from '#/i18n'
import { findPost, loadCopy } from '#/posts'
import { pageHead } from '#/seo'

export const Route = createFileRoute('/$locale/$slug')({
  loader: async ({ params }) => {
    if (!isLocale(params.locale) || !findPost(params.slug)) throw notFound()
    return { copy: await loadCopy(params.slug, params.locale) }
  },
  head: ({ params }) => {
    const post = findPost(params.slug)
    if (!post || !isLocale(params.locale)) return {}
    const { meta, styles, shareImages } = post
    const head = pageHead({
      locale: params.locale,
      ...meta.search[params.locale],
      image: shareImages[params.locale],
      themeColor: meta.band.background,
      post: meta,
    })
    return {
      meta: head.meta,
      // `precedence` makes React wait for the styles before it shows the post.
      links: [{ rel: 'stylesheet', href: styles, precedence: 'post' }, ...head.links],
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
