import {
  type Color,
  CubicBezierCurve3,
  type Mesh,
  type OrthographicCamera,
  TubeGeometry,
  Vector3,
} from 'three'
import type { SystemId } from '../themes'
import {
  CABLES,
  type CableId,
  type DeviceId,
  type Focus,
  FRAMES,
  type Frame,
  MOVING_CUBES,
  type PartId,
} from './keyframes'
import type { Rig } from './rig'

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const hop = (t: number) => Math.sin(Math.PI * t)

/** Height where a cable leaves a device, and half the depth of a system where it arrives. */
const DEVICE_TOP: Record<DeviceId, number> = {
  ssd1: 0.4,
  ssd2: 0.4,
  nva: 0.35,
  nvb: 0.35,
  hdd: 0.6,
  gpu: 0.65,
  usb: 0.4,
}
const HALF_DEPTH: Record<SystemId, number> = { ub: 2.5, tn: 2.5, ha: 0.85, nx: 2.6, px: 3.3 }
const isDevice = (id: PartId): id is DeviceId => id in DEVICE_TOP
const SYSTEMS = Object.keys(HALF_DEPTH) as SystemId[]
const HARDWARE = ['cpu', 'ram', ...Object.keys(DEVICE_TOP)]

export interface Moment {
  progress: number
  time: number
  /** The reader's own turn of the model, in degrees. */
  turn: { x: number; y: number }
  calm: boolean
}

export interface View {
  width: number
  height: number
  wide: boolean
  /** 1 when text sits on the left of the model, -1 when it sits on the right. */
  side: 1 | -1
}

export function animate(rig: Rig, camera: OrthographicCamera, now: Moment, view: View) {
  const step = clamp(Math.floor(now.progress), 0, FRAMES.length - 1)
  const from = FRAMES[step]!
  const to = FRAMES[Math.min(step + 1, FRAMES.length - 1)]!
  const between = { from, to, raw: now.progress - step, t: smooth(now.progress - step) }

  moveSystems(rig, between)
  fadeHardware(rig, between)
  moveContainers(rig, between)
  drawCables(rig, between, now)
  if (!now.calm) for (const fan of rig.fans) fan.rotation.y = now.time * 3
  aim(camera, between, now, view)
  placeLabels(rig, camera, between, view)
}

interface Between {
  from: Frame
  to: Frame
  raw: number
  t: number
}

const inFocus = (frame: Frame, id: Focus | string) =>
  frame.focus.length === 0 || (frame.focus as readonly string[]).includes(id) ? 1 : 0

function tintPart(rig: Rig, id: string, opacity: number, focus: number, faded: Color) {
  const part = rig.part(id)
  part.opacity = opacity
  if (part.group) part.group.visible = opacity > 0.01
  for (const material of part.materials.values()) {
    material.opacity = material.userData.opacity * opacity
    material.color.copy(material.userData.base).lerp(faded, (1 - focus) * 0.86)
  }
}

function moveSystems(rig: Rig, { from, to, raw, t }: Between) {
  for (const id of SYSTEMS) {
    const a = from.systems[id]
    const b = to.systems[id]
    const { group } = rig.part(id)
    if (!group) continue
    // Home Assistant jumps into NixOS instead of sliding through it.
    const jump = id === 'ha' && a.z !== b.z ? hop(t) * 1.9 : 0
    group.position.set(lerp(a.x, b.x, t), lerp(a.y, b.y, t) + jump, lerp(a.z, b.z, t))
    if (id === 'nx') {
      const spread = smooth(lerp(a.wide, b.wide, clamp(raw * 1.6 - 0.6)))
      group.scale.set(lerp(1, 3.2, spread), 1, lerp(1, 1.25, spread))
    }
    const focus = lerp(inFocus(from, id), inFocus(to, id), t)
    tintPart(rig, id, lerp(a.opacity, b.opacity, t), focus, rig.faded.software)
  }
}

function fadeHardware(rig: Rig, { from, to, t }: Between) {
  tintPart(rig, 'case', 1, 1, rig.faded.software)
  for (const id of HARDWARE) {
    const focus = lerp(inFocus(from, id), inFocus(to, id), t)
    tintPart(rig, id, 1, focus, rig.faded.hardware)
    const strip = rig.strips.get(id as DeviceId)
    if (!strip) continue
    const [before, after] = [from.owners[id as DeviceId], to.owners[id as DeviceId]]
    strip.color
      .copy(rig.owners[before])
      .lerp(rig.owners[after], t)
      .lerp(rig.faded.hardware, (1 - focus) * 0.62)
  }
}

function moveContainers(rig: Rig, { from, to, raw, t }: Between) {
  const focus = lerp(inFocus(from, 'cubes'), inFocus(to, 'cubes'), t)
  rig.cubes.forEach((cube, i) => {
    const a = from.cubes[i]!
    const b = to.cubes[i]!
    const travels = Math.abs(a.at[0] - b.at[0]) + Math.abs(a.at[2] - b.at[2]) > 0.6
    // They leave one after another, each in its own small arc.
    const own = travels ? smooth(clamp(raw * 1.7 - (i % MOVING_CUBES) * 0.026)) : t
    cube.position.set(
      lerp(a.at[0], b.at[0], own),
      lerp(a.at[1], b.at[1], own) + (travels ? hop(own) * 1.7 : 0),
      lerp(a.at[2], b.at[2], own),
    )
    cube.scale.setScalar(lerp(a.scale, b.scale, own))
    cube.visible = lerp(a.opacity, b.opacity, t) > 0.01
  })
  const last = from.cubes.length - 1
  for (const [kind, i] of [['cubes', 0], ['leftovers', last]] as const) {
    const opacity = lerp(from.cubes[i]!.opacity, to.cubes[i]!.opacity, t)
    tintPart(rig, kind, opacity, lerp(0.3, 1, focus), rig.faded.software)
    tintPart(rig, `${kind}-lines`, opacity, 1, rig.faded.software)
  }
}

/* ---------- cables ---------- */

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** The curve a cable takes between two parts, wherever they are right now. */
function route(rig: Rig, id: CableId) {
  const [source, target, , offset] = CABLES[id]
  const f = rig.part(source).group!.position
  const { position: g, scale } = rig.part(target).group!

  if (!isDevice(source)) {
    const start = V(f.x + (target === 'ub' ? -0.3 : 0.4), f.y + 0.1, f.z + HALF_DEPTH.tn)
    const end = V(g.x + offset, g.y + 0.1, g.z + HALF_DEPTH[target])
    return new CubicBezierCurve3(
      start,
      start.clone().add(V(0, -0.15, 1.5)),
      end.clone().add(V(0, -0.15, 1.5)),
      end,
    )
  }

  const top = DEVICE_TOP[source]
  const wide = scale.x > 1.5
  const y = g.y + 0.08
  const z = g.z + HALF_DEPTH[target] * scale.z
  const x = wide ? clamp(f.x, g.x - 5.4, g.x + 5.4) : g.x + offset

  if (source === 'gpu') {
    // The graphics card sits behind the systems, so its cable goes around them.
    if (target === 'nx') {
      const end = wide ? V(g.x + 5.7, y, -2) : V(g.x + 1.8, y + 0.3, -1.6)
      return new CubicBezierCurve3(
        V(f.x, top, f.z - 0.2),
        V(f.x, y + (wide ? 0.2 : 1.3), f.z),
        end.clone().add(V(1, wide ? 0 : 0.5, 0)),
        end,
      )
    }
    return new CubicBezierCurve3(
      V(f.x, top, f.z + 1.2),
      V(f.x, y + 1.6, f.z + 7.2),
      V(x + 1.4, y + 0.2, z + 3.6),
      V(x, y, z),
    )
  }

  const rise = target === 'ha' ? 1.1 : 0.3
  const start = V(f.x, top, f.z - (source === 'usb' ? 0.2 : 0.6))
  return new CubicBezierCurve3(
    start,
    V(f.x, Math.max(top + 0.7, y + (target === 'px' ? -0.3 : rise - 0.2)), start.z),
    V(x, y + (target === 'px' ? -0.1 : rise), z + 1.2),
    V(x, y, z),
  )
}

const TUBE = { along: 40, around: 8 }

function drawCables(rig: Rig, { from, to, raw, t }: Between, now: Moment) {
  for (const [id, cable] of rig.cables) {
    const [a, b] = [from.cables.has(id), to.cables.has(id)]
    // New cables grow at the end of a move, old ones leave at its start.
    const length = a === b ? Number(a) : b ? clamp(raw * 2.2 - 1.1) : 1 - clamp(raw * 2.6)
    cable.tube.visible = length > 0.01
    cable.pulse.visible = false
    if (!cable.tube.visible) continue

    const curve = route(rig, id)
    const shape = [curve.v0, curve.v3].map((v) => v.toArray().map((n) => n.toFixed(2))).join()
    if (shape !== cable.shape) {
      cable.shape = shape
      cable.tube.geometry.dispose()
      cable.tube.geometry = new TubeGeometry(curve, TUBE.along, 0.065, TUBE.around)
    }
    cable.tube.geometry.setDrawRange(0, Math.floor(TUBE.along * length) * TUBE.around * 6)

    const [source, target] = CABLES[id]
    const lit = (frame: Frame) =>
      isDevice(source) ? inFocus(frame, source) * inFocus(frame, target) : inFocus(frame, 'tn')
    const focus = lerp(lit(from), lit(to), t)
    const presence = Math.min(rig.part(source).opacity, rig.part(target).opacity)
    paintCable(cable.tube, rig, presence, focus)

    if (!now.calm && length >= 1 && focus > 0.5 && presence > 0.6) {
      cable.pulse.visible = true
      curve.getPoint((now.time * 0.42 + id.length * 0.13) % 1, cable.pulse.position)
    }
  }
  tintPart(rig, 'pulse', 1, 1, rig.faded.software)
}

function paintCable(tube: Mesh, rig: Rig, presence: number, focus: number) {
  const material = tube.material as ReturnType<Rig['surface']>
  material.opacity = clamp(presence * 1.2) * lerp(0.3, 1, focus)
  material.color.copy(material.userData.base).lerp(rig.faded.software, (1 - focus) * 0.45)
}

/* ---------- camera and labels ---------- */

const point = new Vector3()
const RAD = Math.PI / 180

function aim(camera: OrthographicCamera, { from, to, t }: Between, now: Moment, view: View) {
  const { width, height, wide, side } = view
  const [zoom, azimuth, elevation, x, y, z] = from.camera.map((v, i) =>
    lerp(v, to.camera[i]!, t),
  ) as [number, number, number, number, number, number]
  const az = (azimuth + now.turn.x) * RAD
  const el = (elevation + now.turn.y) * RAD
  camera.position.set(
    x + Math.sin(az) * Math.cos(el) * 60,
    y + Math.sin(el) * 60,
    z + Math.cos(az) * Math.cos(el) * 60,
  )
  camera.lookAt(x, y, z)

  const fit = Math.min((wide ? width * 0.66 : width * 0.98) / 20, height / (wide ? 12.5 : 10.5))
  const unit = fit * (wide ? zoom : Math.min(zoom, 0.94))
  camera.left = -width / 2 / unit
  camera.right = width / 2 / unit
  camera.top = height / 2 / unit
  camera.bottom = -height / 2 / unit
  // On wide screens the model makes room for the text, except in the opening scene.
  const opening = wide ? clamp(1 - now.progress) : 0
  const aside = wide ? lerp(Math.min(width, 1500) * 0.17 * side, 0, opening) : 0
  const down = wide ? lerp(14, height * 0.2, opening) : 0
  camera.setViewOffset(width, height, -aside, -down, width, height)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
}

function labelAnchor(rig: Rig, id: PartId) {
  const { position: g, scale } = rig.part(id).group!
  if (id === 'px') return point.set(g.x - 5.2, g.y + 0.1, g.z + 3.3)
  if (id === 'nx' && scale.x > 1.5) return point.set(g.x - 2, g.y + 1.5, g.z - 2)
  if (isDevice(id)) return point.set(g.x, g.y, g.z + 1.5)
  return point.set(g.x, g.y + 1.3, g.z - (id === 'ha' ? 0 : 1))
}

const overlap = (a: Placed, b: Placed) =>
  a.x < b.x + b.w + 5 && b.x < a.x + a.w + 5 && a.y < b.y + b.h + 5 && b.y < a.y + a.h + 5
interface Placed {
  element: HTMLElement
  above: boolean
  x: number
  y: number
  w: number
  h: number
}

/** Labels belong to the nearer step. They fade out while the model moves and never overlap. */
function placeLabels(rig: Rig, camera: OrthographicCamera, { from, to, raw }: Between, view: View) {
  const near = String(FRAMES.indexOf(raw < 0.5 ? from : to))
  const strength = raw < 0.5 ? clamp(1 - raw * 4.2) : clamp(raw * 4.2 - 3.2)
  const labels: Placed[] = []
  for (const [id, element] of rig.labels) {
    const own = element.querySelector<HTMLElement>(`[data-label="${near}"]`)
    const visible = own !== null && rig.part(id).opacity > 0.25 && strength > 0
    element.style.opacity = visible ? String(strength) : '0'
    if (!visible) continue
    if (element.dataset.near !== near) element.dataset.near = near
    for (const text of element.querySelectorAll<HTMLElement>('[data-label]')) text.hidden = text !== own
    const at = labelAnchor(rig, id).project(camera)
    const [w, h] = [element.offsetWidth, element.offsetHeight]
    const above = !isDevice(id) && id !== 'px'
    labels.push({
      element,
      above,
      w,
      h,
      x: clamp(((at.x + 1) / 2) * view.width - w / 2, 6, view.width - w - 6),
      y: ((1 - at.y) / 2) * view.height + (above ? -h - 8 : 8),
    })
  }

  const placed: Placed[] = []
  for (const label of labels) {
    for (let tries = 0; tries < 8; tries++) {
      const blocker = placed.find((other) => overlap(label, other))
      if (!blocker) break
      label.y = label.above ? blocker.y - label.h - 6 : blocker.y + blocker.h + 6
    }
    placed.push(label)
    const y = clamp(label.y, view.wide ? 46 : 0, view.height - label.h - (view.wide ? 34 : 4))
    label.element.style.transform = `translate(${label.x.toFixed(1)}px, ${y.toFixed(1)}px)`
  }
}
