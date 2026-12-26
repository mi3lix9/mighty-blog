import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** bun new-post my-post: makes a small working post to build on. */
const slug = process.argv[2]
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: bun new-post <name-in-small-letters>')
  process.exit(1)
}
const folder = join(import.meta.dirname, '../src/posts', slug)
if (existsSync(folder)) {
  console.error(`src/posts/${slug} already exists.`)
  process.exit(1)
}

const today = new Date().toISOString().slice(0, 10)
const root = slug.replace(/^(\d)/, 'post-$1')
const files: Record<string, string> = {
  'meta.ts': `import type { PostMeta } from '../types'

export default {
  slug: '${slug}',
  date: '${today}',
  colors: { deep: '#062c38', main: '#0f766e', side: '#3f37c9', glow: '#35c9a5' },
  text: {
    en: { title: 'Title', line: 'A few words', summary: 'One sentence.' },
    ar: { title: 'العنوان', line: 'بضع كلمات', summary: 'جملة واحدة.' },
    ja: { title: 'タイトル', line: '短い説明', summary: '一文で。' },
  },
  search: {
    en: { title: 'Title people search for', description: 'What the post covers, in about 150 characters.' },
    ar: { title: 'عنوان يبحث عنه الناس', description: 'ما تتناوله التدوينة في نحو 150 حرفًا.' },
    ja: { title: '検索される言葉を使ったタイトル', description: '記事の内容を80文字ほどで。' },
  },
} satisfies PostMeta
`,
  'Cover.tsx': `import { motion } from 'motion/react'
import type { DemoProps } from '../types'

/** Plays on the home page. \`active\` is true while it fills the screen. */
export default function Cover({ active }: DemoProps) {
  return (
    <motion.svg viewBox="0 0 100 100" width="260" animate={{ scale: active ? 1 : 0.5 }} aria-hidden="true">
      <circle cx="50" cy="50" r="45" fill="#ffb59c" />
    </motion.svg>
  )
}
`,
  'copy/types.ts': `export interface Copy {
  steps: { title: string; body: string }[]
}
`,
  'copy/en.ts': copy('First step', 'Second step', 'Say what happens here.'),
  'copy/ar.ts': copy('الخطوة الأولى', 'الخطوة الثانية', 'اشرح ما يحدث هنا.'),
  'copy/ja.ts': copy('最初のステップ', '次のステップ', 'ここで何が起きるかを書きます。'),
  'post.css': `.${root} {
  background: #0b3d3a;
  color: #eafff6;

  .story-step {
    padding-inline: var(--gutter);
  }
  .story-stage {
    display: grid;
    place-items: center;
  }
}
`,
  'Post.tsx': `import { motion, useTransform } from 'motion/react'
import { LocaleSwitch } from '#/kit/LocaleSwitch'
import { ScrollStory, Step, StoryProvider, useStory } from '#/kit/ScrollStory'
import type { PostProps } from '../types'
import type { Copy } from './copy/types'

export default function Post({ copy }: PostProps<Copy>) {
  return (
    <main className="${root}">
      <StoryProvider count={copy.steps.length}>
        <LocaleSwitch />
        <ScrollStory stage={<Stage />}>
          {copy.steps.map((step, i) => (
            <Step key={step.title} index={i}>
              <div>
                <h2>{step.title}</h2>
                <p>{step.body}</p>
              </div>
            </Step>
          ))}
        </ScrollStory>
      </StoryProvider>
    </main>
  )
}

/** Draw anything here. \`progress\` is 0 on the first step, 1 on the second, and so on. */
function Stage() {
  const { progress } = useStory()
  const scale = useTransform(progress, [0, 1], [0.5, 1.5])
  return (
    <motion.svg viewBox="0 0 100 100" width="200" style={{ scale }} aria-hidden="true">
      <circle cx="50" cy="50" r="45" fill="#ff8f6b" />
    </motion.svg>
  )
}
`,
}

function copy(first: string, second: string, body: string) {
  return `import type { Copy } from './types'

export default {
  steps: [
    { title: '${first}', body: '${body}' },
    { title: '${second}', body: '${body}' },
  ],
} satisfies Copy
`
}

mkdirSync(join(folder, 'copy'), { recursive: true })
for (const [name, content] of Object.entries(files)) writeFileSync(join(folder, name), content)
console.log(`Made src/posts/${slug}. Run "bun dev" and open /en/${slug}/`)
