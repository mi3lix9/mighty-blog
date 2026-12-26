import type { ComponentType } from 'react'
import type { Locale } from '#/i18n'
import type { DemoProps } from '#/posts/types'

export const KINDS = ['library', 'app', 'writing'] as const
export type Kind = (typeof KINDS)[number]

/** One full screen on the home page: a project, or a post. */
export interface Work {
  id: string
  kind: Kind
  /** ISO date it started or was published. The newest comes first. */
  date: string
  /** Pinned work comes before the rest, lowest number first. */
  pin?: number
  /** White text must be readable on it. */
  color: string
  /** Where a project lives. A post has a page here instead. */
  href?: string
  /** The demo acts out what the project does, without running it. */
  simulated?: true
  text: Record<Locale, { title: string; line: string; body: string }>
  Demo: ComponentType<DemoProps>
}
