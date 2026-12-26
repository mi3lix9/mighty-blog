import { Link } from '@tanstack/react-router'
import { useHotkeys } from '@tanstack/react-hotkeys'
import { motion, useTransform } from 'motion/react'
import { type RefObject, useEffect, useRef, useState } from 'react'
import { type Locale, SITE } from '#/i18n'
import { LocaleSwitch } from '#/kit/LocaleSwitch'
import { useStory } from '#/kit/ScrollStory'
import type { Copy } from './copy/types'
import { STAGE_IDS, VMS } from './data'
import { THEME_NAMES, THEMES, type ThemeName } from './themes'

/** Until this step the hardware still runs Proxmox. */
const DIRECT_FROM = 5
const SECTIONS = ['vms', 'memory', 'disks', 'snapshots', 'settings', 'checks', 'lessons'] as const

export function Chrome({
  copy,
  locale,
  theme,
  onTheme,
}: {
  copy: Copy
  locale: Locale
  theme: ThemeName
  onTheme: (theme: ThemeName) => void
}) {
  const { active, count, progress, goTo } = useStory()
  const menu = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState<false | 'menu' | 'theme'>(false)
  const filled = useTransform(progress, [0, count - 1], [0, 1])
  const stage = STAGE_IDS[active - 1]

  useEffect(() => {
    if (!open) return menu.current?.close()
    menu.current?.showModal()
    const first = open === 'theme' ? '[aria-pressed=true]' : 'a'
    menu.current?.querySelector<HTMLElement>(first)?.focus()
  }, [open])

  const forward = () => {
    if (pastStory()) scrollBy({ top: innerHeight * 0.6 })
    else if (active === count - 1) document.getElementById(SECTIONS[0])?.scrollIntoView()
    else goTo(active + 1)
  }
  const back = () => (pastStory() ? scrollBy({ top: -innerHeight * 0.6 }) : goTo(active - 1))
  useHotkeys(
    [
      { hotkey: 'J', callback: forward },
      { hotkey: 'K', callback: back },
      { hotkey: 'M', callback: () => setOpen('menu') },
      { hotkey: 'T', callback: () => setOpen('theme') },
    ],
    { enabled: !open },
  )

  return (
    <>
      <header className="bar">
        <div>
          <button type="button" className="bar-menu" aria-label={copy.chrome.menu} aria-haspopup="dialog" onClick={() => setOpen('menu')}>
            ≡
          </button>
          <nav aria-label={copy.chrome.stages}>
            {STAGE_IDS.map((id, i) => (
              <button
                key={id}
                type="button"
                title={copy.stages[id].stage}
                aria-label={copy.stages[id].stage}
                aria-current={active === i + 1 ? 'step' : undefined}
                onClick={() => goTo(i + 1)}
              >
                {i}
              </button>
            ))}
          </nav>
        </div>
        <p>{stage ? copy.stages[stage].title : <bdi>~/homelab</bdi>}</p>
        <div className="bar-end">
          <span className="bar-status">
            {copy.chrome.vms} <b>{VMS[stage ?? 'before'].length}</b>
          </span>
          <span className="bar-status">
            {copy.chrome.onMetal} <b>{active >= DIRECT_FROM ? 'NixOS' : 'Proxmox'}</b>
          </span>
          <LocaleSwitch className="bar-lang" />
        </div>
        <motion.i className="bar-progress" style={{ scaleX: filled }} />
      </header>

      <footer className="keys" dir="ltr" aria-hidden="true">
        <b>NORMAL</b>
        <span>
          <kbd>j</kbd>/<kbd>k</kbd> <bdi>{copy.chrome.step}</bdi>
        </span>
        <span>
          <kbd>t</kbd> <bdi>{copy.chrome.theme}</bdi>
        </span>
        <span>
          <kbd>m</kbd> <bdi>{copy.chrome.menu}</bdi>
        </span>
        <span>
          {active}/{count - 1}
        </span>
      </footer>

      <Menu menu={menu} copy={copy} locale={locale} theme={theme} onTheme={onTheme} onClose={() => setOpen(false)} />
    </>
  )
}

const pastStory = () =>
  (document.querySelector('.story')?.getBoundingClientRect().bottom ?? 0) < innerHeight * 0.6

function Menu({
  menu,
  copy,
  locale,
  theme,
  onTheme,
  onClose,
}: {
  menu: RefObject<HTMLDialogElement | null>
  copy: Copy
  locale: Locale
  theme: ThemeName
  onTheme: (theme: ThemeName) => void
  onClose: () => void
}) {
  return (
    <dialog
      ref={menu}
      className="menu"
      aria-label={copy.chrome.menu}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="menu-body">
        <Link to="/$locale" params={{ locale }}>
          {SITE[locale].home}
        </Link>
        <h2>{copy.chrome.goTo}</h2>
        {SECTIONS.map((id) => (
          <a key={id} href={`#${id}`} onClick={onClose}>
            {copy[id].nav}
          </a>
        ))}
        <h2>{copy.chrome.theme}</h2>
        {THEME_NAMES.map((name) => (
          <button key={name} type="button" aria-pressed={name === theme} onClick={() => onTheme(name)}>
            <bdi>{name}</bdi>
            <span className="swatches">
              {(['px', 'ub', 'tn', 'nx', 'ha'] as const).map((id) => (
                <i key={id} style={{ background: THEMES[name][id] }} />
              ))}
            </span>
          </button>
        ))}
        <button type="button" onClick={onClose}>
          {copy.chrome.close}
        </button>
      </div>
    </dialog>
  )
}
