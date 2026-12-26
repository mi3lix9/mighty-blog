import type { ComponentType } from 'react'
import type { Locale } from '#/i18n'

/**
 * A gradient. White text is read on `deep`, `main` and `side`, so all three must be dark enough.
 * `glow` is the bright spot behind the demo.
 */
export interface Colors {
  deep: string
  main: string
  side: string
  glow: string
}

export interface PostMeta {
  slug: string
  /** ISO date. The newest post comes first. */
  date: string
  colors: Colors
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
