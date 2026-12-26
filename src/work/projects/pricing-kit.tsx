import { AnimatePresence, animate, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useSequence } from '#/kit/useSequence'
import type { DemoProps } from '#/posts/types'
import type { Work } from '../types'

const TEXT = {
  en: {
    items: ['Saudi coffee', 'Ajwa dates'],
    net: 'Before VAT',
    vat: 'VAT 15%',
    total: 'Total',
    currency: 'SAR',
    less: 'Fewer',
    more: 'More',
  },
  ar: {
    items: ['قهوة سعودية', 'تمر عجوة'],
    net: 'قبل الضريبة',
    vat: 'الضريبة 15%',
    total: 'المجموع',
    currency: 'ر.س',
    less: 'أنقص',
    more: 'زد',
  },
  ja: {
    items: ['コーヒー', 'デーツ'],
    net: '税抜',
    vat: '付加価値税 15%',
    total: '合計',
    currency: 'SAR',
    less: '減らす',
    more: '増やす',
  },
}

/** Halalas, never fractions of a riyal. */
const PRICES = [1800, 2450]
const riyals = (halalas: number) => (halalas / 100).toFixed(2)

/** VAT already inside a price: 15 parts of every 115, rounded once, on the total. */
export const vatInside = (gross: number) => Math.round((gross * 15) / 115)

const OPENING = [1100, 700]

function Order({ active, locale }: DemoProps) {
  const text = TEXT[locale]
  const [played] = useSequence(active, OPENING)
  const [changed, setChanged] = useState<number[]>()
  // Until the reader touches it, the order fills itself.
  const amounts = changed ?? [1 + Math.min(played, 1), Math.max(1, played)]
  const total = PRICES.reduce((sum, price, i) => sum + price * amounts[i]!, 0)
  const vat = vatInside(total)
  const change = (item: number, by: number) =>
    setChanged(amounts.map((n, i) => (i === item ? Math.max(0, Math.min(9, n + by)) : n)))

  return (
    <div className="paper order">
      {text.items.map((name, i) => (
        <div key={name} className="order-line">
          <span>{name}</span>
          <span className="stepper">
            <button
              type="button"
              aria-label={`${text.less}: ${name}`}
              onClick={() => change(i, -1)}
            >
              −
            </button>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.b
                key={amounts[i]}
                initial={{ y: -8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
              >
                {amounts[i]}
              </motion.b>
            </AnimatePresence>
            <button type="button" aria-label={`${text.more}: ${name}`} onClick={() => change(i, 1)}>
              +
            </button>
          </span>
          <Rolling value={PRICES[i]! * amounts[i]!} />
        </div>
      ))}
      <div className="order-split" aria-hidden="true">
        <i />
        <i />
      </div>
      <dl>
        <div>
          <dt data-key="net">{text.net}</dt>
          <dd>
            <Rolling value={total - vat} />
          </dd>
        </div>
        <div>
          <dt data-key="vat">{text.vat}</dt>
          <dd>
            <Rolling value={vat} />
          </dd>
        </div>
        <div className="order-total">
          <dt>{text.total}</dt>
          <dd>
            <bdi>{text.currency}</bdi> <Rolling value={total} />
          </dd>
        </div>
      </dl>
    </div>
  )
}

/** An amount that rolls to its new value. */
function Rolling({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef(value)
  const calm = useReducedMotion()
  useEffect(() => {
    const run = animate(shown.current, value, {
      duration: calm ? 0 : 0.5,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => {
        shown.current = n
        if (ref.current) ref.current.textContent = riyals(Math.round(n))
      },
    })
    return () => run.stop()
  }, [value, calm])
  // React writes the first amount only. After that the animation owns the text.
  const [first] = useState(() => riyals(value))
  return (
    <span ref={ref} className="amount">
      {first}
    </span>
  )
}

export default {
  id: 'pricing-kit',
  kind: 'library',
  date: '2026-12-12',
  colors: { deep: '#3f0a3c', main: '#c0185a', side: '#8a24a8', glow: '#ffab3d' },
  href: 'https://github.com/mi3lix9/pricing-kit',
  text: {
    en: {
      title: 'pricing-kit',
      line: 'Exact order pricing',
      body: 'Totals, discounts, VAT and refunds, never off by a halala. Change the order.',
    },
    ar: {
      title: 'pricing-kit',
      line: 'تسعير دقيق للطلبات',
      body: 'مجاميع وخصومات وضريبة واسترجاع، دون فرق هللة واحدة. غيّر الطلب.',
    },
    ja: {
      title: 'pricing-kit',
      line: '注文金額を正確に計算',
      body: '合計、割引、税、返金まで、1ハララの誤差もなく計算します。注文を変えてみてください。',
    },
  },
  Demo: Order,
} satisfies Work
