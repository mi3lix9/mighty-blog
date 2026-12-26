import { motion } from 'motion/react'
import { useSequence } from '#/kit/useSequence'
import type { DemoProps } from '#/posts/types'
import type { Work } from '../types'

const TEXT = {
  en: {
    steps: ['Build the invoice', 'Sign it', 'Check it like ZATCA does', 'Send it and get the QR'],
    invoice: 'Tax invoice',
    accepted: 'Accepted',
  },
  ar: {
    steps: ['أنشئ الفاتورة', 'وقّعها', 'افحصها كما تفحصها زاتكا', 'أرسلها واستلم رمز QR'],
    invoice: 'فاتورة ضريبية',
    accepted: 'مقبولة',
  },
  ja: {
    steps: ['請求書を作る', '署名する', 'ZATCAと同じ基準で検証', '送信してQRを受け取る'],
    invoice: '税務請求書',
    accepted: '承認済み',
  },
}

const PAUSES = [500, 1000, 1000, 1200]
const LINES = [0.82, 0.6, 0.7]
/** A real code: it opens the project on GitHub. */
const QR_SIZE = 29
const QR =
  'M0 0h7v1h-7zM11 0h2v1h-2zM14 0h1v1h-1zM18 0h1v1h-1zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h3v1h-3zM12 1h1v1h-1zM16 1h1v1h-1zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM14 2h1v1h-1zM18 2h2v1h-2zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h4v1h-4zM13 3h1v1h-1zM15 3h3v1h-3zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM11 4h2v1h-2zM14 4h1v1h-1zM16 4h4v1h-4zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM10 5h3v1h-3zM14 5h1v1h-1zM16 5h1v1h-1zM18 5h1v1h-1zM20 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h1v1h-1zM10 7h1v1h-1zM16 7h1v1h-1zM0 8h1v1h-1zM6 8h1v1h-1zM8 8h3v1h-3zM12 8h1v1h-1zM17 8h1v1h-1zM19 8h1v1h-1zM21 8h2v1h-2zM25 8h3v1h-3zM0 9h1v1h-1zM2 9h1v1h-1zM4 9h2v1h-2zM9 9h2v1h-2zM13 9h5v1h-5zM19 9h1v1h-1zM21 9h1v1h-1zM23 9h2v1h-2zM26 9h2v1h-2zM0 10h2v1h-2zM4 10h3v1h-3zM8 10h1v1h-1zM13 10h4v1h-4zM18 10h1v1h-1zM20 10h1v1h-1zM24 10h1v1h-1zM3 11h1v1h-1zM10 11h2v1h-2zM13 11h1v1h-1zM18 11h1v1h-1zM20 11h2v1h-2zM25 11h1v1h-1zM0 12h4v1h-4zM5 12h2v1h-2zM9 12h1v1h-1zM11 12h3v1h-3zM15 12h2v1h-2zM18 12h1v1h-1zM20 12h1v1h-1zM22 12h2v1h-2zM28 12h1v1h-1zM0 13h1v1h-1zM3 13h1v1h-1zM5 13h1v1h-1zM8 13h2v1h-2zM12 13h1v1h-1zM15 13h3v1h-3zM19 13h2v1h-2zM22 13h3v1h-3zM27 13h2v1h-2zM2 14h1v1h-1zM4 14h3v1h-3zM11 14h1v1h-1zM15 14h1v1h-1zM18 14h1v1h-1zM20 14h2v1h-2zM24 14h3v1h-3zM0 15h1v1h-1zM3 15h1v1h-1zM7 15h4v1h-4zM12 15h1v1h-1zM15 15h2v1h-2zM19 15h1v1h-1zM23 15h2v1h-2zM26 15h1v1h-1zM28 15h1v1h-1zM0 16h1v1h-1zM2 16h3v1h-3zM6 16h3v1h-3zM12 16h1v1h-1zM15 16h5v1h-5zM21 16h1v1h-1zM23 16h1v1h-1zM25 16h2v1h-2zM0 17h1v1h-1zM4 17h2v1h-2zM8 17h3v1h-3zM13 17h7v1h-7zM22 17h3v1h-3zM26 17h3v1h-3zM0 18h2v1h-2zM5 18h6v1h-6zM15 18h1v1h-1zM19 18h1v1h-1zM24 18h2v1h-2zM28 18h1v1h-1zM0 19h1v1h-1zM4 19h2v1h-2zM8 19h2v1h-2zM11 19h3v1h-3zM15 19h2v1h-2zM20 19h1v1h-1zM22 19h1v1h-1zM0 20h1v1h-1zM2 20h2v1h-2zM6 20h1v1h-1zM9 20h4v1h-4zM14 20h1v1h-1zM17 20h1v1h-1zM19 20h6v1h-6zM26 20h3v1h-3zM8 21h2v1h-2zM14 21h2v1h-2zM18 21h1v1h-1zM20 21h1v1h-1zM24 21h2v1h-2zM0 22h7v1h-7zM9 22h1v1h-1zM15 22h3v1h-3zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h3v1h-3zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h1v1h-1zM11 23h1v1h-1zM14 23h3v1h-3zM18 23h3v1h-3zM24 23h1v1h-1zM28 23h1v1h-1zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM9 24h6v1h-6zM16 24h1v1h-1zM19 24h7v1h-7zM28 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM10 25h2v1h-2zM14 25h3v1h-3zM18 25h4v1h-4zM25 25h2v1h-2zM28 25h1v1h-1zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM12 26h2v1h-2zM15 26h1v1h-1zM18 26h10v1h-10zM0 27h1v1h-1zM6 27h1v1h-1zM9 27h2v1h-2zM12 27h3v1h-3zM22 27h2v1h-2zM25 27h2v1h-2zM28 27h1v1h-1zM0 28h7v1h-7zM8 28h4v1h-4zM13 28h5v1h-5zM19 28h1v1h-1zM22 28h3v1h-3zM26 28h1v1h-1z'

function Invoice({ active, locale }: DemoProps) {
  const text = TEXT[locale]
  const [done, setDone] = useSequence(active, PAUSES)
  return (
    <div className="invoice-demo">
      <ol className="paper invoice-steps">
        {text.steps.map((step, i) => (
          <li key={step}>
            <button
              type="button"
              aria-pressed={i < done}
              onClick={() => setDone(done === i + 1 ? i : i + 1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="10.5" />
                <motion.path
                  d="M7 12.5l3.5 3.5L17 9"
                  initial={false}
                  animate={{ pathLength: i < done ? 1 : 0, opacity: i < done ? 1 : 0 }}
                />
              </svg>
              {step}
            </button>
          </li>
        ))}
      </ol>
      <div className="paper invoice" data-done={done}>
        <b>{text.invoice}</b>
        {LINES.map((width, i) => (
          <motion.i
            key={width}
            initial={false}
            animate={{ scaleX: done > 0 ? width : 0.08 }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
          />
        ))}
        <svg className="invoice-signature" viewBox="0 0 120 40" aria-hidden="true">
          <motion.path
            d="M4 28C14 4 24 4 22 22S34 34 42 16s10 14 18 8 8-14 14-6 6 12 14 4 14-6 26-2"
            initial={false}
            animate={{ pathLength: done > 1 ? 1 : 0, opacity: done > 1 ? 1 : 0 }}
            transition={{ duration: 0.7 }}
          />
        </svg>
        <motion.svg
          className="invoice-qr"
          viewBox={`-2 -2 ${QR_SIZE + 4} ${QR_SIZE + 4}`}
          role="img"
          aria-label="QR: github.com/mi3lix9/fatoora-kit"
          initial={false}
          animate={{ clipPath: done > 3 ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.6 }}
        >
          <path d={QR} />
        </motion.svg>
        <motion.span
          className="invoice-stamp"
          initial={false}
          animate={
            done > 3 ? { scale: 1, opacity: 1, rotate: -9 } : { scale: 1.7, opacity: 0, rotate: 4 }
          }
          transition={{ type: 'spring', stiffness: 420, damping: 22, delay: done > 3 ? 0.45 : 0 }}
        >
          {text.accepted}
        </motion.span>
      </div>
    </div>
  )
}

export default {
  id: 'fatoora-kit',
  kind: 'library',
  date: '2026-12-09',
  colors: { deep: '#062c38', main: '#0f766e', side: '#3f37c9', glow: '#35c9a5' },
  href: 'https://github.com/mi3lix9/fatoora-kit',
  simulated: true,
  text: {
    en: {
      title: 'fatoora-kit',
      line: 'Saudi e-invoicing (ZATCA)',
      body: 'From an order to an accepted invoice, in TypeScript. Unofficial, and open source.',
    },
    ar: {
      title: 'fatoora-kit',
      line: 'الفوترة الإلكترونية (زاتكا)',
      body: 'من الطلب إلى فاتورة مقبولة، بلغة TypeScript. مشروع غير رسمي ومفتوح المصدر.',
    },
    ja: {
      title: 'fatoora-kit',
      line: 'サウジの電子請求書（ZATCA）',
      body: '注文から承認済みの請求書までをTypeScriptで。非公式のオープンソースです。',
    },
  },
  Demo: Invoice,
} satisfies Work
