import type { SystemId } from './themes'

/** Every number in this post. The words around them live in `copy/`. */

export const STEP_IDS = ['hero', 'before', 'nixos', 'containers', 'files', 'proxmox', 'now'] as const
export type StepId = (typeof STEP_IDS)[number]
export type StageId = Exclude<StepId, 'hero'>
export const STAGE_IDS = STEP_IDS.slice(1) as StageId[]

/** Virtual machines still needed once each stage was done. */
export const VMS: Record<StageId, SystemId[]> = {
  before: ['ub', 'tn', 'ha'],
  nixos: ['ub', 'tn', 'ha', 'nx'],
  containers: ['tn', 'ha', 'nx'],
  files: ['ha', 'nx'],
  proxmox: ['ha'],
  now: ['ha'],
}

/** What a terminal showed at each stage. Terminals speak English everywhere. */
export const TERMINAL: Record<StageId, { command: string; output: string }> = {
  before: {
    command: 'qm list',
    output:
      'ubuntu          running  64 GB\ntruenas         running  32 GB\nhome-assistant  running   4 GB',
  },
  nixos: { command: 'nixos-install --flake .#homelab', output: 'nixos    running as a VM' },
  containers: { command: 'incus list', output: 'home-assistant  RUNNING' },
  files: {
    command: 'zpool import storage',
    output: 'storage  ONLINE\nmirror   8 TB + 8 TB\ncopied   0 bytes',
  },
  proxmox: { command: 'systemd-detect-virt', output: 'none' },
  now: {
    command: 'fastfetch',
    output: 'os       NixOS 26.11\ncpu      40 threads\nmemory   125 GB\nvms      1',
  },
}

/** Gigabytes of the 128 GB, by who holds them. Ordered so that similar colours never touch. */
export const MEMORY = [
  { id: 'ubuntu', before: 32, after: 0 },
  { id: 'stuck', before: 32, after: 0 },
  { id: 'proxmox', before: 28, after: 0 },
  { id: 'truenas', before: 32, after: 0 },
  { id: 'nixos', before: 0, after: 108 },
  { id: 'cache', before: 0, after: 16 },
  { id: 'homeAssistant', before: 4, after: 4 },
] as const
export type MemoryRow = (typeof MEMORY)[number]
export type MemoryId = MemoryRow['id']
export type Moment = 'before' | 'after'

export const MEMORY_COLOUR: Record<MemoryId, string> = {
  ubuntu: 'var(--ub)',
  stuck: 'color-mix(in srgb, var(--ub) 34%, var(--bg))',
  truenas: 'var(--tn)',
  homeAssistant: 'var(--ha)',
  proxmox: 'var(--px)',
  nixos: 'var(--nx)',
  cache: 'color-mix(in srgb, var(--fg) 55%, var(--bg))',
}

type Health = 'up' | 'down' | 'risk'
/** What each disk takes down with it. */
export const DISKS = [
  { id: 'ssd1', name: 'SSD 1', system: 'up', apps: 'up', files: 'up' },
  { id: 'ssd2', name: 'SSD 2', system: 'down', apps: 'down', files: 'down' },
  { id: 'nvmeA', name: 'NVMe A', system: 'up', apps: 'up', files: 'up' },
  { id: 'nvmeB', name: 'NVMe B', system: 'up', apps: 'down', files: 'up' },
  { id: 'big1', name: '8 TB 1', system: 'up', apps: 'up', files: 'risk' },
  { id: 'big2', name: '8 TB 2', system: 'up', apps: 'up', files: 'risk' },
] as const satisfies readonly ({ id: string; name: string } & Record<
  'system' | 'apps' | 'files',
  Health
>)[]
export type Disk = (typeof DISKS)[number]
export type DiskId = Disk['id']
export const PARTNER: Partial<Record<DiskId, DiskId>> = { big1: 'big2', big2: 'big1' }
export const UNUSED: readonly DiskId[] = ['ssd1', 'nvmeA']

/** How many snapshots sanoid keeps of each kind. */
export const SNAPSHOTS = [
  { kind: 'hourly', keep: 24 },
  { kind: 'daily', keep: 30 },
  { kind: 'monthly', keep: 6 },
] as const
export type SnapshotKind = (typeof SNAPSHOTS)[number]['kind']

export const SETTINGS = [
  { id: 'cache', code: '"zfs.zfs_arc_max=17179869184"' },
  { id: 'pools', code: 'boot.zfs.extraPools = [ "storage" ];' },
  { id: 'watchdog', code: 'RuntimeWatchdogSec = "60s";' },
  { id: 'incus', code: 'virtualisation.incus.enable = true;' },
  { id: 'sanoid', code: 'services.sanoid.enable = true;' },
  { id: 'smartd', code: 'services.smartd.enable = true;' },
] as const

export const CHECKS = [
  { id: 'files', value: 214_195, unit: '' },
  { id: 'nvme', value: 52_119, unit: '' },
  { id: 'homeAssistant', value: 32, unit: ' GB' },
  { id: 'oldVms', value: 128, unit: ' GB' },
] as const
