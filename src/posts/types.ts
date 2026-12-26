import type { ComponentType } from 'react'
import type { Locale } from '#/i18n'

export interface PostMeta {
  slug: string
  /** ISO date, also the sort order on the home page. */
  date: string
  /** Colours of the band this post gets on the home page. */
  band: { background: string; ink: string; accent: string }
  repo?: string
  text: Record<Locale, { title: string; summary: string }>
  /** What search results and shared links show: say what the post is about, in words people search. */
  search: Record<Locale, { title: string; description: string }>
}

export interface PostProps<Copy> {
  copy: Copy
  locale: Locale
}

export type PostComponent = ComponentType<PostProps<any>>
