import { POSTS } from '#/posts'
import type { Work } from './types'

/** Every file in `projects/` and every post is on the home page. Nothing else to register. */
const projects = import.meta.glob<Work>('./projects/*.tsx', { eager: true, import: 'default' })

const posts = POSTS.map(
  ({ meta, Cover }): Work => ({
    id: meta.slug,
    kind: 'writing',
    date: meta.date,
    color: meta.color,
    text: {
      en: { ...meta.text.en, body: meta.text.en.summary },
      ar: { ...meta.text.ar, body: meta.text.ar.summary },
      ja: { ...meta.text.ja, body: meta.text.ja.summary },
    },
    Demo: Cover,
  }),
)

const place = ({ pin = Infinity }: Work) => pin

export const WORK: Work[] = [...Object.values(projects), ...posts].sort((a, b) =>
  place(a) === place(b) ? b.date.localeCompare(a.date) : place(a) - place(b),
)
