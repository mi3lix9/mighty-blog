import { AnimatePresence, motion } from 'motion/react'
import { type ReactNode, useEffect, useState } from 'react'
import { useSequence } from '#/kit/useSequence'
import type { DemoProps } from '#/posts/types'
import type { Work } from '../types'

const TEXT = {
  en: {
    ask: 'run the tests before we ship',
    may: 'I need to run this first:',
    allow: 'Allow once',
    deny: 'Deny',
    yes: 'All green. Ready to ship.',
    no: 'OK, I won’t run it.',
    thanks: 'Great, shipping it.',
    again: 'Play again',
  },
  ar: {
    ask: 'شغّل الاختبارات قبل أن ننشر',
    may: 'أحتاج إلى تشغيل هذا أولًا:',
    allow: 'اسمح مرة',
    deny: 'ارفض',
    yes: 'نجحت كلها. جاهز للنشر.',
    no: 'حسنًا، لن أشغّله.',
    thanks: 'رائع، سأنشره الآن.',
    again: 'أعد العرض',
  },
  ja: {
    ask: '公開前にテストを実行して',
    may: '先にこれを実行する必要があります：',
    allow: '今回だけ許可',
    deny: '拒否',
    yes: 'すべて成功しました。公開できます。',
    no: '了解です。実行しません。',
    thanks: 'ありがとう。公開します。',
    again: 'もう一度',
  },
}

const OPENING = [500, 1300]
const ANSWER = [1400, 1300]

function Chat({ active, locale }: DemoProps) {
  const text = TEXT[locale]
  const [step] = useSequence(active, OPENING)
  const [allowed, setAllowed] = useState<boolean>()
  const [after] = useSequence(allowed !== undefined, ANSWER)
  useEffect(() => {
    if (!active) setAllowed(undefined)
  }, [active])

  return (
    <div className="paper chat" aria-live="polite">
      <AnimatePresence initial={false}>
        {step > 0 && (
          <Message key="ask" mine>
            <b>@bot</b> {text.ask}
          </Message>
        )}
        {step === 1 && <Typing key="typing" />}
        {step > 1 && (
          <Message key="may">
            {text.may}
            <code dir="ltr">bun test</code>
            {allowed === undefined && (
              <span className="chat-choice">
                <button type="button" onClick={() => setAllowed(true)}>
                  {text.allow}
                </button>
                <button type="button" onClick={() => setAllowed(false)}>
                  {text.deny}
                </button>
              </span>
            )}
          </Message>
        )}
        {allowed && after === 0 && <Typing key="running" />}
        {allowed && after > 0 && <Message key="yes">{text.yes}</Message>}
        {allowed && after > 1 && (
          <Message key="thanks" mine>
            {text.thanks}
          </Message>
        )}
        {allowed === false && <Message key="no">{text.no}</Message>}
        {(allowed === false || after > 1) && (
          <motion.button
            key="again"
            type="button"
            className="chat-again"
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setAllowed(undefined)}
          >
            {text.again}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

function Message({ mine, children }: { mine?: boolean; children: ReactNode }) {
  return (
    <motion.div
      layout
      className="message"
      data-mine={mine}
      initial={{ opacity: 0, y: 16, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
    >
      {children}
    </motion.div>
  )
}

const Typing = () => (
  <Message>
    <span className="typing" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  </Message>
)

export default {
  id: 'nawah',
  kind: 'app',
  date: '2026-12-16',
  colors: { deep: '#2b0a4f', main: '#9a1fb5', side: '#5b2be0', glow: '#ff74b8' },
  href: 'https://github.com/mi3lix9/nawah',
  simulated: true,
  text: {
    en: {
      title: 'Nawah',
      line: 'Chat for people and agents',
      body: 'People and AI agents share the same rooms, and you decide what an agent may do.',
    },
    ar: {
      title: 'نواة',
      line: 'محادثة للناس والوكلاء',
      body: 'يتشارك الناس ووكلاء الذكاء الاصطناعي الغرف نفسها، وأنت تقرر ما يُسمح للوكيل بفعله.',
    },
    ja: {
      title: 'Nawah',
      line: '人とエージェントのチャット',
      body: '人とAIエージェントが同じ部屋で働きます。エージェントに何を許すかは、あなたが決めます。',
    },
  },
  Demo: Chat,
} satisfies Work
