import type { ComponentType } from 'react'
import type { Locale } from '#/i18n'

export interface PostMeta {
  slug: string
  /** ISO date. The newest post comes first. */
  date: string
  /** The post's colour on the home page. White text must be readable on it. */
  color: string
  repo?: string
  /** `line` is the few words under the title in the home page list. */
  text: Record<Locale, { title: string; line: string; summary: string }>
  /** What search results and shared links show: say what the post is about, in words people search. */
  search: Record<Locale, { title: string; description: string }>
}

/** What the home page shows for a post or project. `active` is true while it fills the screen. */
export interface DemoProps {
  active: boolean
  locale: Locale
}

export interface PostProps<Copy> {
  copy: Copy
  locale: Locale
}

export type PostComponent = ComponentType<PostProps<any>>
