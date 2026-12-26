import { type ComponentType, type LazyExoticComponent, lazy } from 'react'
import { LOCALES, type Locale } from '#/i18n'
import type { DemoProps, PostComponent, PostMeta } from './types'

/**
 * A post is a folder:
 *   meta.ts            title, date and colour
 *   Cover.tsx          what plays on the home page
 *   Post.tsx           the post, free to look and behave as it likes
 *   post.css           its styles, linked in the page's head so it never shows unstyled
 *   copy/{en,ar,ja}.ts its words
 *   share/*.jpg        pictures for shared links, made by `bun share-images`
 * Adding the folder is enough. Nothing else has to be registered.
 */
const metas = import.meta.glob<PostMeta>('./*/meta.ts', { eager: true, import: 'default' })
const covers = import.meta.glob<ComponentType<DemoProps>>('./*/Cover.tsx', { eager: true, import: 'default' })
const bodies = import.meta.glob<{ default: PostComponent }>('./*/Post.tsx')
const styles = import.meta.glob<string>('./*/post.css', {
  eager: true,
  query: '?url',
  import: 'default',
})
const pictures = import.meta.glob<string>('./*/share/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
})
const copies = import.meta.glob<object>('./*/copy/{en,ar,ja}.ts', { import: 'default' })

export interface Post {
  meta: PostMeta
  styles: string
  shareImages: Partial<Record<Locale, string>>
  Cover: ComponentType<DemoProps>
  Body: LazyExoticComponent<PostComponent>
}

export const POSTS: Post[] = Object.values(metas)
  .map((meta) => ({
    meta,
    styles: styles[`./${meta.slug}/post.css`]!,
    shareImages: Object.fromEntries(
      LOCALES.map((locale) => [locale, pictures[`./${meta.slug}/share/${locale}.jpg`]]),
    ),
    Cover: covers[`./${meta.slug}/Cover.tsx`]!,
    Body: lazy(bodies[`./${meta.slug}/Post.tsx`]!),
  }))
  .sort((a, b) => b.meta.date.localeCompare(a.meta.date))

export const findPost = (slug: string) => POSTS.find((post) => post.meta.slug === slug)

export const loadCopy = (slug: string, locale: Locale) =>
  copies[`./${slug}/copy/${locale}.ts`]!()
