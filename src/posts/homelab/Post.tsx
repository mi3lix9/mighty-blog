import { Link } from '@tanstack/react-router'
import { type CSSProperties, lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { formatDate, LANGUAGE, type Locale, SITE } from '#/i18n'
import { ScrollStory, Step, StoryProvider } from '#/kit/ScrollStory'
import { readStored, store } from '#/kit/storage'
import type { PostProps } from '../types'
import { Chrome } from './Chrome'
import type { Copy } from './copy/types'
import { STAGE_IDS, STEP_IDS, TERMINAL } from './data'
import './homelab.css'
import meta from './meta'
import { Disks } from './sections/Disks'
import { Memory } from './sections/Memory'
import { Checks, Lessons, Settings } from './sections/Notes'
import { Snapshots } from './sections/Snapshots'
import { VmChart } from './sections/VmChart'
import type { PartId } from './story/keyframes'
import { isTheme, SYSTEM_NAMES, THEMES, type ThemeName } from './themes'
import { Prompt, Rich } from './ui'

const ServerModel = lazy(() => import('./story/ServerModel'))

const PART_NAMES: Partial<Record<PartId, string>> = {
  ...SYSTEM_NAMES,
  ssd2: 'SSD 2',
  nvb: 'NVMe B',
  hdd: '2 × 8 TB',
}

export default function Homelab({ copy, locale }: PostProps<Copy>) {
  const [theme, chooseTheme] = useTheme()
  const vars = Object.fromEntries(
    Object.entries(THEMES[theme]).map(([name, colour]) => [`--${name}`, colour]),
  ) as CSSProperties

  return (
    <div className="homelab" style={vars}>
      <StoryProvider count={STEP_IDS.length}>
        <Chrome copy={copy} locale={locale} theme={theme} onTheme={chooseTheme} />
        <ScrollStory stage={<Stage copy={copy} locale={locale} theme={theme} />}>
          <Step index={0} className="hero">
            <div>
              <h1>{copy.hero.title}</h1>
              <p>{copy.hero.body}</p>
              <p className="hint">{copy.hero.hint}</p>
            </div>
          </Step>
          {STAGE_IDS.map((id, i) => (
            <Step key={id} index={i + 1}>
              <StageCard copy={copy.stages[id]} index={i + 1} terminal={TERMINAL[id]} />
            </Step>
          ))}
        </ScrollStory>
      </StoryProvider>
      <main className="desk">
        <VmChart copy={copy} locale={locale} />
        <Memory copy={copy} locale={locale} />
        <Disks copy={copy} />
        <Snapshots copy={copy} locale={locale} />
        <Settings copy={copy} />
        <Checks copy={copy} locale={locale} />
        <Lessons copy={copy} />
      </main>
      <footer className="end">
        <Link to="/$locale" params={{ locale }}>
          {SITE[locale].home}
        </Link>
        <a href={meta.repo}>{copy.repo}</a>
        <time dateTime={meta.date}>{formatDate(meta.date, locale)}</time>
      </footer>
    </div>
  )
}

function StageCard({
  copy,
  index,
  terminal,
}: {
  copy: Copy['stages']['now']
  index: number
  terminal: { command: string; output: string }
}) {
  return (
    <div className="window">
      <div className="window-body">
        <header>
          <span>{copy.stage}</span>
          <span>
            {index}/{STAGE_IDS.length}
          </span>
        </header>
        <div className="window-content">
          <h2>{copy.title}</h2>
          <p>
            <Rich>{copy.body}</Rich>
          </p>
          <Prompt>{terminal.command}</Prompt>
          <pre dir="ltr">{terminal.output}</pre>
        </div>
      </div>
    </div>
  )
}

/** The 3D model only exists in the browser, and only where WebGL does. The story reads fine without it. */
function Stage({ copy, locale, theme }: { copy: Copy; locale: Locale; theme: ThemeName }) {
  const [canDraw, setCanDraw] = useState(false)
  useEffect(() => {
    setCanDraw(document.createElement('canvas').getContext('webgl2') !== null)
  }, [])

  const labels = useMemo(
    () =>
      (Object.entries(PART_NAMES) as [PartId, string][]).map(([id, name]) => ({
        id,
        name,
        notes: STAGE_IDS.flatMap((stage, i) => {
          const notes: Partial<Record<PartId, string>> = copy.stages[stage].notes
          const note = notes[id]
          return note ? [{ step: i + 1, note }] : []
        }),
      })),
    [copy],
  )

  if (!canDraw) return null
  return (
    <Suspense>
      <ServerModel palette={THEMES[theme]} labels={labels} rtl={LANGUAGE[locale].dir === 'rtl'} alt={copy.chrome.model} />
    </Suspense>
  )
}

function useTheme() {
  const [theme, setTheme] = useState<ThemeName>('Tokyo Night')
  useEffect(() => {
    const saved = readStored('homelab-theme')
    if (isTheme(saved)) setTheme(saved)
  }, [])
  const choose = (next: ThemeName) => {
    setTheme(next)
    store('homelab-theme', next)
  }
  return [theme, choose] as const
}
