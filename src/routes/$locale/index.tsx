import { createFileRoute } from '@tanstack/react-router'
import homeStyles from '#/home/home.css?url'
import { Home } from '#/home/Home'
import { isLocale, SITE } from '#/i18n'
import { homeTitle, pageHead } from '#/seo'
import { WORK } from '#/work'

const shareImages = import.meta.glob<string>('../../share/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const Route = createFileRoute('/$locale/')({
  head: ({ params }) => {
    if (!isLocale(params.locale)) return {}
    const head = pageHead({
      locale: params.locale,
      title: homeTitle(params.locale),
      description: SITE[params.locale].intro,
      image: shareImages[`../../share/${params.locale}.jpg`],
      themeColor: WORK[0]!.colors.deep,
    })
    return {
      meta: head.meta,
      links: [{ rel: 'stylesheet', href: homeStyles, precedence: 'post' }, ...head.links],
    }
  },
  component: function HomePage() {
    const { locale } = Route.useRouteContext()
    return <Home locale={locale} />
  },
})
