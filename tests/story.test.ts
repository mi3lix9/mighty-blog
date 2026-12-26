import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { LOCALES } from '../src/i18n'
import { vatInside } from '../src/work/projects/pricing-kit'
import { storyPosition } from '../src/kit/story-position'
import {
  CHECKS,
  DISKS,
  MEMORY,
  SNAPSHOTS,
  STAGE_IDS,
  STEP_IDS,
  VMS,
} from '../src/posts/homelab/data'
import ar from '../src/posts/homelab/copy/ar'
import en from '../src/posts/homelab/copy/en'
import ja from '../src/posts/homelab/copy/ja'
import meta from '../src/posts/homelab/meta'
import { CABLES, type CableId, FRAMES } from '../src/posts/homelab/story/keyframes'

describe('storyPosition', () => {
  const centres = [0, 100, 200]
  test('rests on a step, then moves to the next one', () => {
    expect(storyPosition(centres, 0)).toEqual({ raw: 0, eased: 0 })
    expect(storyPosition(centres, 20).eased).toBe(0)
    expect(storyPosition(centres, 50).eased).toBeCloseTo(0.5)
    expect(storyPosition(centres, 80).eased).toBe(1)
  })
  test('stays inside the story above and below it', () => {
    expect(storyPosition(centres, -500).eased).toBe(0)
    expect(storyPosition(centres, 900).eased).toBe(2)
  })
})

describe('homelab story', () => {
  test('has one 3D frame per step', () => {
    expect(FRAMES).toHaveLength(STEP_IDS.length)
  })
  test('never connects a cable to a system that is gone', () => {
    for (const frame of FRAMES)
      for (const id of frame.cables as ReadonlySet<CableId>)
        expect(frame.systems[CABLES[id][1]].opacity).toBeGreaterThan(0)
  })
})

describe('homelab numbers', () => {
  test('memory always adds up to 128 GB', () => {
    const total = (moment: 'before' | 'after') => MEMORY.reduce((sum, row) => sum + row[moment], 0)
    expect(total('before')).toBe(128)
    expect(total('after')).toBe(128)
  })
  test('the chart description matches the data', () => {
    const counts = STAGE_IDS.map((id) => String(VMS[id].length))
    for (const { vms } of [en, ar, ja]) expect([...(vms.chart.match(/\d/g) ?? [])]).toEqual(counts)
  })
})

describe('translations', () => {
  const tokens = (text: string) => new Set(text.match(/\{\w+\}/g))
  const strings = (value: unknown, path = ''): [string, string][] =>
    typeof value === 'string'
      ? [[path, value]]
      : Object.entries(value as object).flatMap(([key, inner]) => strings(inner, `${path}.${key}`))
  const english = strings(en)

  for (const [name, copy] of Object.entries({ ar, ja }))
    test(`${name} has the same keys, and the same tokens in every stage`, () => {
      expect(strings(copy).map(([path]) => path)).toEqual(english.map(([path]) => path))
      for (const id of STAGE_IDS)
        expect(tokens(copy.stages[id].body)).toEqual(tokens(en.stages[id].body))
    })
  test('every record in the data has words', () => {
    expect(Object.keys(en.disks.each)).toEqual(DISKS.map(({ id }) => id))
    expect(Object.keys(en.checks.each)).toEqual(CHECKS.map(({ id }) => id))
    expect(Object.keys(en.snapshots.kinds)).toEqual(SNAPSHOTS.map(({ kind }) => kind))
  })
})

describe('search and sharing', () => {
  for (const locale of LOCALES)
    test(`${locale} fits in a search result and has share pictures`, () => {
      const { title, description } = meta.search[locale]
      expect(title.length).toBeLessThanOrEqual(60)
      expect(description.length).toBeLessThanOrEqual(160)
      for (const folder of ['', 'posts/homelab/'])
        expect(existsSync(`${import.meta.dir}/../src/${folder}share/${locale}.jpg`)).toBe(true)
    })
})

describe('home page', () => {
  test('VAT inside a price is a whole number of halalas', () => {
    expect(vatInside(11500)).toBe(1500)
    expect(vatInside(8500)).toBe(1109)
    expect(vatInside(0)).toBe(0)
  })
})
