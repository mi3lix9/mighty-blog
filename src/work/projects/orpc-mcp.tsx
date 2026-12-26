import { AnimatePresence, motion } from 'motion/react'
import { useSequence } from '#/kit/useSequence'
import type { DemoProps } from '#/posts/types'
import type { Work } from '../types'

const TEXT = {
  en: {
    toggle: 'Share with AI',
    tools: 'Tools the AI can see',
    none: 'Nothing yet',
    what: 'Create a new planet',
  },
  ar: {
    toggle: 'شاركها مع الذكاء الاصطناعي',
    tools: 'الأدوات التي يراها الذكاء الاصطناعي',
    none: 'لا شيء بعد',
    what: 'أنشئ كوكبًا جديدًا',
  },
  ja: {
    toggle: 'AIに公開する',
    tools: 'AIから見えるツール',
    none: 'まだありません',
    what: '新しい惑星を作る',
  },
}

const PAUSES = [1300]

function Tools({ active, locale }: DemoProps) {
  const text = TEXT[locale]
  const [on, set] = useSequence(active, PAUSES)
  const shared = on > 0
  return (
    <div className="mcp">
      <div className="paper mcp-code">
        <pre dir="ltr">
          <code>
            <span>export const createPlanet = os</span>
            <AnimatePresence initial={false}>
              {shared && (
                <motion.mark
                  key="line"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                >
                  {'  .meta(mcp.tool({ description }))'}
                </motion.mark>
              )}
            </AnimatePresence>
            <span>{'  .input(planet)'}</span>
            <span>{'  .handler(save)'}</span>
          </code>
        </pre>
        <button
          type="button"
          role="switch"
          aria-checked={shared}
          onClick={() => set(shared ? 0 : 1)}
        >
          <span className="switch">
            <motion.i layout transition={{ type: 'spring', stiffness: 500, damping: 32 }} />
          </span>
          {text.toggle}
        </button>
      </div>
      <div className="paper mcp-tools">
        <b>{text.tools}</b>
        <AnimatePresence mode="popLayout" initial={false}>
          {shared ? (
            <motion.div
              key="tool"
              className="mcp-tool"
              initial={{ opacity: 0, y: -26, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            >
              <code dir="ltr">createPlanet</code>
              {text.what}
            </motion.div>
          ) : (
            <motion.p
              key="none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {text.none}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default {
  id: 'orpc-mcp',
  kind: 'library',
  date: '2025-06-19',
  colors: { deep: '#3b0b22', main: '#c2361a', side: '#a01c9f', glow: '#ffa24a' },
  href: 'https://github.com/mi3lix9/orpc-mcp',
  simulated: true,
  text: {
    en: {
      title: 'orpc-mcp',
      line: 'Your API as tools for AI',
      body: 'Add one line to a procedure you already have, and Claude or ChatGPT can use it.',
    },
    ar: {
      title: 'orpc-mcp',
      line: 'واجهتك البرمجية أدواتٍ للذكاء الاصطناعي',
      body: 'أضف سطرًا واحدًا إلى إجراء لديك، ليستخدمه Claude أو ChatGPT.',
    },
    ja: {
      title: 'orpc-mcp',
      line: 'APIをAIのツールに',
      body: '今あるプロシージャに1行加えるだけで、ClaudeやChatGPTから使えるようになります。',
    },
  },
  Demo: Tools,
} satisfies Work
