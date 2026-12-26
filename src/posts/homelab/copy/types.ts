import type { CHECKS, DiskId, MemoryId, Moment, SETTINGS, SnapshotKind, StageId } from '../data'
import type { PartId } from '../story/keyframes'

/** Write a system's name as `{nx}`, `{px}`, `{ub}`, `{tn}` or `{ha}` and it gets its colour. */
export interface Copy {
  hero: { title: string; body: string; hint: string }
  stages: Record<
    StageId,
    { stage: string; title: string; body: string; notes: Partial<Record<PartId, string>> }
  >
  chrome: {
    model: string
    stages: string
    menu: string
    goTo: string
    theme: string
    vms: string
    onMetal: string
    step: string
    close: string
  }
  vms: { nav: string; title: string; body: string; axis: string; chart: string }
  memory: {
    nav: string
    title: string
    body: string
    when: string
    moment: Record<Moment, string>
    view: string
    views: Record<'sticks' | 'chart' | 'table', string>
    holder: string
    change: string
    names: Record<MemoryId, string>
    facts: { from: string; to: string; label: string }[]
  }
  disks: {
    nav: string
    title: string
    body: string
    disk: string
    role: string
    system: string
    apps: string
    files: string
    health: Record<'up' | 'down' | 'risk', string>
    state: Record<'online' | 'idle' | 'failed', string>
    fail: string
    table: string
    each: Record<DiskId, { role: string; title: string; body: string; note: string }>
  }
  snapshots: {
    nav: string
    title: string
    body: string
    slider: string
    /** `{when}` becomes "3 hours ago" in the reader's language. */
    result: string
    kinds: Record<SnapshotKind, string>
  }
  settings: {
    nav: string
    title: string
    each: Record<(typeof SETTINGS)[number]['id'], string>
  }
  checks: {
    nav: string
    title: string
    body: string
    each: Record<(typeof CHECKS)[number]['id'], string>
  }
  lessons: { nav: string; title: string; each: { title: string; body: string }[] }
  repo: string
}
