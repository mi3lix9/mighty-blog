import { LANGUAGE, LOCALES, type Locale, SITE } from '#/i18n'

/** Where the site lives, like https://example.com. Links for search engines must be absolute. */
const ORIGIN = import.meta.env.VITE_SITE_URL?.replace(/\/+$/, '')

const GITHUB = 'https://github.com/mi3lix9'
const AUTHOR = {
  '@type': 'Person',
  name: SITE.en.name,
  alternateName: [SITE.ar.name, 'mi3lix9'],
  url: ORIGIN ? `${ORIGIN}/` : GITHUB,
  sameAs: [GITHUB],
}

const pathOf = (locale: Locale, slug?: string) => (slug ? `/${locale}/${slug}/` : `/${locale}/`)

/** Which page to show readers of each language, and everyone else. */
function languageLinks(slug?: string) {
  if (!ORIGIN) return []
  return [
    ...LOCALES.map((locale) => ({
      rel: 'alternate',
      hrefLang: locale as string,
      href: ORIGIN + pathOf(locale, slug),
    })),
    { rel: 'alternate', hrefLang: 'x-default', href: ORIGIN + (slug ? pathOf('en', slug) : '/') },
  ]
}

const website = (locale: Locale) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE[locale].name,
  description: SITE[locale].intro,
  inLanguage: locale,
  url: ORIGIN && `${ORIGIN}/`,
  author: AUTHOR,
})

export const homeTitle = (locale: Locale) => `${SITE[locale].name} · ${SITE[locale].role}`

/** Head tags of `/`, the language picker. */
export const pickerHead = () => ({
  meta: [
    { title: homeTitle('en') },
    { name: 'description', content: SITE.en.intro },
    { 'script:ld+json': website('en') },
  ],
  links: [...(ORIGIN ? [{ rel: 'canonical', href: `${ORIGIN}/` }] : []), ...languageLinks()],
})

/** Head tags of a page that exists in every language. With `post`, it is an article. */
export function pageHead({
  locale,
  title,
  description,
  image,
  themeColor,
  post,
}: {
  locale: Locale
  title: string
  description: string
  /** Share picture, 1200 × 630. */
  image?: string
  themeColor: string
  post?: { slug: string; date: string }
}) {
  const site = SITE[locale].name
  const url = ORIGIN && ORIGIN + pathOf(locale, post?.slug)
  const picture = ORIGIN && image && ORIGIN + image
  const property = (name: string, content: string) => ({ property: name, content })

  return {
    meta: [
      { title: post ? `${title} · ${site}` : title },
      { name: 'description', content: description },
      { name: 'author', content: AUTHOR.name },
      { name: 'robots', content: 'max-image-preview:large' },
      { name: 'theme-color', content: themeColor },
      property('og:site_name', site),
      property('og:type', post ? 'article' : 'website'),
      property('og:title', title),
      property('og:description', description),
      property('og:locale', LANGUAGE[locale].og),
      ...LOCALES.filter((other) => other !== locale).map((other) =>
        property('og:locale:alternate', LANGUAGE[other].og),
      ),
      ...(post ? [property('article:published_time', post.date)] : []),
      ...(url ? [property('og:url', url)] : []),
      { name: 'twitter:card', content: picture ? 'summary_large_image' : 'summary' },
      ...(picture
        ? [
            property('og:image', picture),
            property('og:image:width', '1200'),
            property('og:image:height', '630'),
            property('og:image:alt', title),
          ]
        : []),
      {
        'script:ld+json': post
          ? {
              '@context': 'https://schema.org',
              '@type': 'BlogPosting',
              headline: title,
              description,
              datePublished: post.date,
              inLanguage: locale,
              author: AUTHOR,
              image: picture,
              url,
              mainEntityOfPage: url,
            }
          : website(locale),
      },
    ],
    links: [...(url ? [{ rel: 'canonical', href: url }] : []), ...languageLinks(post?.slug)],
  }
}
