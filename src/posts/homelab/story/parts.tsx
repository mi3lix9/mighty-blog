import { createContext, type ReactNode, use, useMemo } from 'react'
import type { BufferGeometry } from 'three'
import type { SystemId } from '../themes'
import { box, disc, edges, slab } from './geometry'
import { CABLES, type CableId, CUBE_COUNT, type DeviceId, MOVING_CUBES, type Point } from './keyframes'
import { type Paint, shade, tint } from './paint'
import type { Rig } from './rig'

/* ---------- small vocabulary the model is built from ---------- */

export const RigContext = createContext<Rig>(null!)
const PartContext = createContext('')

function Part({ id, at = [0, 0, 0], children }: { id: string; at?: Point; children: ReactNode }) {
  const rig = use(RigContext)
  return (
    <group
      position={at}
      ref={(group) => {
        rig.part(id).group = group
      }}
    >
      <PartContext value={id}>{children}</PartContext>
    </group>
  )
}

/** A painted shape. `flat` ones are details: no outline and no shadow. */
function Solid({
  shape,
  paint,
  at = [0, 0, 0],
  turn = 0,
  tilt = 0,
  flat = false,
}: {
  shape: () => BufferGeometry
  paint: Paint | 'owner'
  at?: Point
  turn?: number
  tilt?: number
  flat?: boolean
}) {
  const rig = use(RigContext)
  const part = use(PartContext)
  const [geometry, lines] = useMemo(() => {
    const made = shape()
    return [made, flat ? null : edges(made)]
  }, [])
  const material = paint === 'owner' ? rig.strip(part as DeviceId) : rig.surface(part, paint)
  return (
    <mesh
      geometry={geometry}
      material={material}
      position={at}
      rotation={[tilt, turn, 0]}
      castShadow={!flat}
      receiveShadow
    >
      {lines && paint !== 'owner' && (
        <lineSegments geometry={lines} material={rig.outline(part, paint)} />
      )}
    </mesh>
  )
}

const range = (count: number) => Array.from({ length: count }, (_, i) => i)

/* ---------- hardware ---------- */

const GOLD = tint('px', 0.8)
const DARK = shade(0.13)

function Board() {
  return (
    <>
      <Part id="case">
        <Solid shape={() => slab(15.4, 0.45, 11, 0.7)} paint={shade(0.2)} at={[0, -0.43, 0]} />
        <Solid shape={() => slab(14.6, 0.12, 10.2, 0.4)} paint={shade(0.07)} />
        {range(7).map((i) => (
          <Solid key={i} flat shape={() => box(0.03, 0.01, 2.2)} paint={shade(0.3)} at={[-5.8 + i * 1.7, 0.125, 1.55]} />
        ))}
      </Part>
      <Part id="cpu">
        {[-5, -1.9].map((x) => (
          <group key={x}>
            {range(9).map((i) => (
              <Solid key={i} shape={() => box(1.7, 0.72, 0.08)} paint={shade(0.4)} at={[x, 0.55, -3.2 + i * 0.2]} />
            ))}
            <Solid shape={() => slab(1.8, 0.16, 1.9, 0.1)} paint={shade(0.27)} at={[x, 0.92, -2.4]} />
          </group>
        ))}
      </Part>
      <Part id="ram">
        {range(8).map((i) => (
          <Solid key={i} shape={() => box(0.09, 0.62, 2.6)} paint={i % 2 ? tint('ha', 0.42) : DARK} at={[0.2 + i * 0.36, 0.44, -2.4]} />
        ))}
      </Part>
    </>
  )
}

function Ssd({ id, at }: { id: DeviceId; at: Point }) {
  return (
    <Part id={id} at={at}>
      <Solid shape={() => slab(1.35, 0.26, 1.9, 0.12)} paint={shade(0.16)} />
      <Solid flat shape={() => slab(1.1, 0.03, 1.1, 0.06)} paint="owner" at={[0, 0.26, -0.2]} />
      <Solid shape={() => box(0.7, 0.05, 0.08)} paint={GOLD} at={[0, 0.1, -0.98]} />
    </Part>
  )
}

function Nvme({ id, at }: { id: DeviceId; at: Point }) {
  return (
    <Part id={id} at={at}>
      <Solid shape={() => slab(0.78, 0.09, 2.5, 0.05)} paint={tint('ha', 0.3)} />
      {[-0.72, 0.02, 0.72].map((z) => (
        <Solid key={z} shape={() => slab(0.56, 0.1, 0.52, 0.04)} paint={DARK} at={[0, 0.09, z]} />
      ))}
      <Solid flat shape={() => slab(0.62, 0.03, 1.9, 0.04)} paint="owner" at={[0, 0.2, 0]} />
      <Solid shape={() => box(0.6, 0.04, 0.12)} paint={GOLD} at={[0, 0.05, -1.25]} />
    </Part>
  )
}

function BigDisks() {
  return (
    <Part id="hdd" at={[2.6, 0.12, 3.4]}>
      {[-1.25, 1.25].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Solid shape={() => slab(2.2, 0.42, 2.7)} paint={shade(0.3)} />
          <Solid flat shape={() => disc(0.88, 0.06, 48)} paint={shade(0.55)} at={[0, 0.46, -0.2]} />
          <Solid flat shape={() => disc(0.22, 0.09, 24)} paint={shade(0.07)} at={[0, 0.48, -0.2]} />
          <Solid flat shape={() => box(0.1, 0.05, 1.15)} paint={shade(0.07)} at={[0.5, 0.53, 0.45]} turn={0.55} />
          <Solid flat shape={() => slab(1.8, 0.03, 0.32, 0.05)} paint="owner" at={[0, 0.42, 1.08]} />
        </group>
      ))}
    </Part>
  )
}

function GraphicsCard() {
  const rig = use(RigContext)
  return (
    <Part id="gpu" at={[6.2, 0.12, -2]}>
      <Solid shape={() => slab(1.7, 0.5, 4.2, 0.14)} paint={shade(0.16)} />
      {[-0.95, 0.95].map((z, fan) => (
        <group key={z}>
          <Solid flat shape={() => disc(0.7, 0.05)} paint={shade(0.04)} at={[0, 0.51, z]} />
          <group
            position={[0, 0.56, z]}
            ref={(group) => {
              if (group) rig.fans[fan] = group
            }}
          >
            {range(7).map((blade) => (
              <group key={blade} rotation={[0, (blade * Math.PI * 2) / 7, 0]}>
                <Solid flat shape={() => box(0.58, 0.03, 0.16)} paint={shade(0.5)} at={[0.33, 0, 0]} tilt={0.5} />
              </group>
            ))}
          </group>
        </group>
      ))}
      <Solid flat shape={() => slab(1.4, 0.03, 0.2, 0.04)} paint="owner" at={[0, 0.5, 0]} />
    </Part>
  )
}

export function Hardware() {
  return (
    <>
      <Board />
      <Ssd id="ssd1" at={[-6.1, 0.12, 3.5]} />
      <Ssd id="ssd2" at={[-4.2, 0.12, 3.5]} />
      <Nvme id="nva" at={[-2.4, 0.12, 3.4]} />
      <Nvme id="nvb" at={[-0.9, 0.12, 3.4]} />
      <BigDisks />
      <GraphicsCard />
      <Part id="usb" at={[6.3, 0.12, 2.2]}>
        <Solid flat shape={() => slab(0.62, 0.3, 1.1, 0.1)} paint="owner" />
        <Solid shape={() => box(0.42, 0.18, 0.5)} paint={shade(0.45)} at={[0, 0.15, 0.75]} />
      </Part>
    </>
  )
}

/* ---------- software ---------- */

/** A system is a glass box standing on a coloured floor. */
function System({
  id,
  size: [width, height, depth],
  children,
}: {
  id: SystemId
  size: Point
  children?: ReactNode
}) {
  const rig = use(RigContext)
  const [glass, frame] = useMemo(() => {
    const made = slab(width, height, depth, 0.22)
    return [made, edges(made, 40)]
  }, [])
  return (
    <Part id={id}>
      <Solid shape={() => slab(width, 0.14, depth, 0.22)} paint={tint(id, 0.55)} />
      <mesh geometry={glass} material={rig.surface(id, tint(id), 0.1)} position={[0, 0.1, 0]} renderOrder={5} />
      <lineSegments geometry={frame} material={rig.outline(id, tint(id))} position={[0, 0.1, 0]} renderOrder={6} />
      {children}
    </Part>
  )
}

export function Software() {
  return (
    <>
      <Part id="px">
        <Solid shape={() => slab(11.6, 0.32, 6.6, 0.35)} paint={tint('px', 0.5)} />
      </Part>
      <System id="ub" size={[3.3, 1.15, 5]} />
      <System id="tn" size={[1.8, 1.15, 5]}>
        {range(3).map((i) => (
          <group key={i}>
            <Solid shape={() => disc(0.56, 0.22)} paint={shade(0.96)} at={[0, 0.27 + i * 0.27, 0]} />
            <Solid flat shape={() => disc(0.57, 0.04)} paint={tint('tn')} at={[0, 0.4 + i * 0.27, 0]} />
          </group>
        ))}
      </System>
      <System id="ha" size={[1.6, 1.15, 1.7]}>
        <Solid shape={() => box(0.72, 0.42, 0.62)} paint={shade(0.96)} at={[0, 0.35, 0]} />
        <Solid shape={() => disc(0.64, 0.38, 4, 0)} paint={tint('ha')} at={[0, 0.75, 0]} turn={Math.PI / 4} />
        <Solid flat shape={() => box(0.17, 0.25, 0.03)} paint={tint('ha')} at={[0, 0.27, 0.32]} />
      </System>
      <System id="nx" size={[3.6, 1.35, 5.2]} />
      <Containers />
    </>
  )
}

function Containers() {
  const rig = use(RigContext)
  const [cube, lines] = useMemo(() => {
    const made = slab(0.33, 0.33, 0.33, 0.06)
    return [made, edges(made)]
  }, [])
  return range(CUBE_COUNT).map((i) => {
    const kind = i < MOVING_CUBES ? 'cubes' : 'leftovers'
    return (
      <mesh
        key={i}
        geometry={cube}
        material={rig.surface(kind, shade(kind === 'cubes' ? 0.96 : 0.3))}
        castShadow
        receiveShadow
        ref={(mesh) => {
          if (mesh) rig.cubes[i] = mesh
        }}
      >
        <lineSegments geometry={lines} material={rig.outline(`${kind}-lines`, tint('bg'))} />
      </mesh>
    )
  })
}

/** Tubes are reshaped every frame they move, so they start out empty. */
export function Cables() {
  const rig = use(RigContext)
  const pulse = useMemo(() => disc(0.13, 0.2, 16), [])
  return (Object.keys(CABLES) as CableId[]).map((id) => (
    <group
      key={id}
      ref={(group) => {
        if (!group) return
        const [tube, light] = group.children as Parameters<typeof rig.cables.set>[1]['tube'][]
        rig.cables.set(id, { tube: tube!, pulse: light!, shape: '' })
      }}
    >
      <mesh material={rig.surface(`cable ${id}`, tint(CABLES[id][2]))} castShadow visible={false} />
      <mesh geometry={pulse} material={rig.surface('pulse', shade(0.96))} visible={false} />
    </group>
  ))
}
