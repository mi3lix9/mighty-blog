import type { SystemId } from '../themes'

/**
 * The 3D story as data. Each step only says what changes. `FRAMES` holds the full state of every
 * step, and the scene draws whatever lies between two of them.
 */
export type DeviceId = 'ssd1' | 'ssd2' | 'nva' | 'nvb' | 'hdd' | 'gpu' | 'usb'
export type PartId = SystemId | DeviceId
export type Focus = PartId | 'cubes'
export type Owner = SystemId | 'none'
export type CableId = keyof typeof CABLES
export type Point = [number, number, number]

/** from, to, colour, sideways offset where it lands */
export const CABLES = {
  'ssd1>px': ['ssd1', 'px', 'px', -4.4],
  'nva>px': ['nva', 'px', 'px', -1.4],
  'gpu>ub': ['gpu', 'ub', 'ub', 1.2],
  'hdd>tn': ['hdd', 'tn', 'tn', 0.45],
  'ssd2>tn': ['ssd2', 'tn', 'tn', -0.5],
  'usb>ha': ['usb', 'ha', 'ha', 0.3],
  'ssd2>nx': ['ssd2', 'nx', 'nx', -1.3],
  'nvb>nx': ['nvb', 'nx', 'nx', -0.4],
  'hdd>nx': ['hdd', 'nx', 'nx', 0.7],
  'gpu>nx': ['gpu', 'nx', 'nx', 1.5],
  'tn>ub': ['tn', 'ub', 'tn', 0.9],
  'tn>nx': ['tn', 'nx', 'tn', -1],
} as const satisfies Record<string, readonly [PartId, PartId, SystemId, number]>

export interface Pose {
  x: number
  y: number
  z: number
  opacity: number
  /** NixOS only: spread over the whole server. */
  wide: number
}

interface Cube {
  at: Point
  scale: number
  opacity: number
}

export interface Frame {
  systems: Record<SystemId, Pose>
  cables: ReadonlySet<CableId>
  owners: Record<DeviceId, Owner>
  cubes: Cube[]
  /** zoom, azimuth, elevation, target x, y, z */
  camera: readonly [number, number, number, number, number, number]
  /** Parts that keep their colour. Empty means everything. */
  focus: readonly Focus[]
}

interface Change {
  systems?: Partial<Record<SystemId, Partial<Pose>>>
  /** Home Assistant sits inside NixOS from here on. */
  nested?: true
  cubes?: CubeHome
  connect?: CableId[]
  disconnect?: CableId[]
  owners?: Partial<Record<DeviceId, Owner>>
  focus?: Focus[]
  camera: Frame['camera']
}
type CubeHome = 'ubuntu' | 'nixos' | 'spread'

const CHANGES: Change[] = [
  // hero
  {
    camera: [0.8, 34, 27, 0, 2.2, 0],
    systems: { px: { opacity: 1 }, ub: { opacity: 1 }, tn: { opacity: 1 }, ha: { opacity: 1 } },
    connect: ['ssd1>px', 'nva>px', 'gpu>ub', 'hdd>tn', 'ssd2>tn', 'usb>ha'],
    owners: { ssd1: 'px', nva: 'px', gpu: 'ub', hdd: 'tn', ssd2: 'tn', usb: 'ha' },
  },
  // before
  { camera: [1.04, 30, 30, -0.6, 2.6, 0.4], connect: ['tn>ub'] },
  // stage 1: NixOS starts as one more VM
  {
    camera: [1.02, 30, 29, 0.6, 2.8, 0.4],
    systems: { nx: { opacity: 1, y: 2.85 } },
    connect: ['nvb>nx'],
    owners: { nvb: 'nx' },
    focus: ['nx', 'nvb'],
  },
  // stage 2: containers and Home Assistant move over
  {
    camera: [1.08, 28, 32, -0.4, 3, -0.2],
    nested: true,
    cubes: 'nixos',
    disconnect: ['gpu>ub', 'tn>ub'],
    connect: ['gpu>nx', 'tn>nx'],
    owners: { gpu: 'nx' },
    focus: ['ub', 'nx', 'cubes', 'gpu', 'ha', 'usb'],
  },
  // stage 3: the big disks move over
  {
    camera: [1.1, 26, 32, 1, 2.4, 1],
    systems: { ub: { opacity: 0, y: 6.5 } },
    disconnect: ['hdd>tn', 'tn>nx', 'ssd2>tn'],
    connect: ['hdd>nx'],
    owners: { hdd: 'nx', ssd2: 'nx' },
    focus: ['tn', 'nx', 'hdd', 'cubes'],
  },
  // stage 4: Proxmox goes
  {
    camera: [0.7, 34, 26, 4.6, 1.6, 0],
    systems: { tn: { opacity: 0, y: 6.5 }, px: { x: 11.4, y: 2.2, opacity: 0.95 } },
    disconnect: ['ssd1>px', 'nva>px'],
    connect: ['ssd2>nx'],
    owners: { ssd1: 'none', nva: 'none' },
    focus: ['px', 'nx', 'cubes', 'ha', 'ssd2'],
  },
  // now
  {
    camera: [1.02, 34, 28, 0, 1.6, 0],
    systems: { px: { x: 17, opacity: 0 }, nx: { x: -0.9, y: 1.5, wide: 1 } },
    cubes: 'spread',
  },
]

export const CUBE_COUNT = 42
/** The first cubes are the containers. The rest is what stayed behind on Ubuntu. */
export const MOVING_CUBES = 24
const FLOOR = 0.14

function placeCubes(home: CubeHome, { ub, nx }: Record<SystemId, Pose>): Cube[] {
  return Array.from({ length: CUBE_COUNT }, (_, i) => {
    const column = i % 6
    const row = Math.floor(i / 6)
    if (home === 'ubuntu' || i >= MOVING_CUBES) {
      const at: Point = [ub.x + (column - 2.5) * 0.47, ub.y + FLOOR, ub.z + (row - 3) * 0.52]
      return { at, scale: 1, opacity: ub.opacity }
    }
    if (home === 'nixos') {
      const at: Point = [nx.x + (column - 2.5) * 0.52, nx.y + FLOOR, -3.35 + row * 0.52]
      return { at, scale: 1, opacity: nx.opacity }
    }
    const at: Point = [-5.7 + (i % 9) * 0.88, nx.y + FLOOR, -2.75 + Math.floor(i / 9) * 1.35]
    return { at, scale: 1.7, opacity: 1 }
  })
}

function buildFrames(): Frame[] {
  const pose = (x: number, y: number): Pose => ({ x, y, z: -1.3, opacity: 0, wide: 0 })
  let systems: Frame['systems'] = {
    px: pose(-0.9, 2.5),
    ub: pose(-4.8, 2.85),
    tn: pose(-2.05, 2.85),
    ha: pose(-0.15, 2.85),
    nx: pose(2.75, 6),
  }
  let owners: Frame['owners'] = {
    ssd1: 'none',
    ssd2: 'none',
    nva: 'none',
    nvb: 'none',
    hdd: 'none',
    gpu: 'none',
    usb: 'none',
  }
  let cables = new Set<CableId>()
  let nested = false
  let home: CubeHome = 'ubuntu'

  return CHANGES.map((change) => {
    systems = Object.fromEntries(
      Object.entries(systems).map(([id, old]) => [
        id,
        { ...old, ...change.systems?.[id as SystemId] },
      ]),
    ) as Frame['systems']
    nested ||= change.nested ?? false
    if (nested) {
      const { nx } = systems
      Object.assign(
        systems.ha,
        nx.wide ? { x: 3.4, y: 1.64, z: -1.3 } : { x: 2.75, y: nx.y + FLOOR, z: 0.25 },
      )
    }
    cables = new Set([
      ...[...cables].filter((id) => !change.disconnect?.includes(id)),
      ...(change.connect ?? []),
    ])
    owners = { ...owners, ...change.owners }
    home = change.cubes ?? home
    return {
      systems,
      cables,
      owners,
      cubes: placeCubes(home, systems),
      camera: change.camera,
      focus: change.focus ?? [],
    }
  })
}

export const FRAMES = buildFrames()
