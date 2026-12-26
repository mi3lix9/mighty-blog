import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { type MotionValue, useInView, useReducedMotion } from 'motion/react'
import { type PointerEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { GridHelper, LineBasicMaterial, type OrthographicCamera } from 'three'
import type { Palette } from '../themes'
import { animate } from './animate'
import type { PartId } from './keyframes'
import { shade, mix } from './paint'
import { Cables, Hardware, RigContext, Software } from './parts'
import { Rig } from './rig'

export interface ModelLabel {
  id: PartId
  name: string
  /** What the label says at each step where it shows. */
  notes: { step: number; note: string }[]
}

interface Turn {
  x: number
  y: number
}

/** The server in 3D. `progress` is the step of the story it shows. It can be turned by hand. */
export default function ServerModel({
  progress,
  palette,
  labels,
  alt,
}: {
  progress: MotionValue<number>
  palette: Palette
  labels: ModelLabel[]
  alt: string
}) {
  const [rig] = useState(() => new Rig())
  const frame = useRef<HTMLDivElement>(null)
  const inView = useInView(frame)
  const [turn, grab] = useTurn()

  return (
    <div className="model" ref={frame} {...grab}>
      <Canvas
        flat
        orthographic
        shadows="percentage"
        dpr={[1, 2]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ manual: true, near: 0.1, far: 200 } as object}
        role="img"
        aria-label={alt}
      >
        <RigContext value={rig}>
          <Lights />
          <Floor palette={palette} />
          <Hardware />
          <Software />
          <Cables />
          <Director rig={rig} progress={progress} palette={palette} turn={turn} />
        </RigContext>
      </Canvas>
      <div aria-hidden="true">
        {labels.map(({ id, name, notes }) => (
          <Label key={id} attach={(element) => rig.labels.set(id, element)}>
            <bdi dir="ltr">{name}</bdi>
            {notes.map(({ step, note }) => (
              <small key={step} data-label={step} hidden>
                {note}
              </small>
            ))}
          </Label>
        ))}
      </div>
    </div>
  )
}

function Label({ attach, children }: { attach: (element: HTMLElement) => void; children: ReactNode }) {
  return (
    <div className="model-label" ref={(element) => void (element && attach(element))}>
      {children}
    </div>
  )
}

function Lights() {
  return (
    <>
      <hemisphereLight args={['#ffffff', '#9aa0b8', 2.5]} />
      <directionalLight
        position={[-9, 20, 11]}
        intensity={1.95}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-radius={5}
      >
        <orthographicCamera attach="shadow-camera" args={[-19, 19, 16, -16, 1, 60]} />
      </directionalLight>
      <directionalLight position={[12, 8, -6]} intensity={0.7} />
    </>
  )
}

function Floor({ palette }: { palette: Palette }) {
  const grid = useMemo(() => {
    const helper = new GridHelper(120, 80)
    helper.material = new LineBasicMaterial({ transparent: true, opacity: 0.55 })
    return helper
  }, [])
  useEffect(() => {
    mix((grid.material as LineBasicMaterial).color, palette, shade(0.13))
  }, [grid, palette])
  return (
    <>
      <primitive object={grid} position={[0, -0.47, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <shadowMaterial opacity={0.35} />
      </mesh>
    </>
  )
}

function Director({
  rig,
  progress,
  palette,
  turn,
}: {
  rig: Rig
  progress: MotionValue<number>
  palette: Palette
  turn: { current: Turn }
}) {
  const calm = useReducedMotion() ?? false
  const camera = useThree((state) => state.camera) as OrthographicCamera
  const now = useRef({ progress: progress.get(), time: 0, turn: { x: 0, y: 0 }, calm })

  useEffect(() => rig.paint(palette), [rig, palette])

  useFrame(({ size }, delta) => {
    const step = Math.min(delta, 0.05)
    const follow = calm ? 1 : 1 - Math.exp(-step * 7)
    const state = now.current
    const goal = progress.get()
    state.calm = calm
    state.time += step
    state.progress += (goal - state.progress) * follow
    if (Math.abs(goal - state.progress) < 0.0005) state.progress = goal
    state.turn.x += (turn.current.x - state.turn.x) * follow
    state.turn.y += (turn.current.y - state.turn.y) * follow
    animate(rig, camera, state, {
      width: size.width,
      height: size.height,
      wide: innerWidth > 820,
    })
  })
  return null
}

/** Drag to turn the model. Scrolling on brings it back. */
function useTurn() {
  const turn = useRef<Turn>({ x: 0, y: 0 })
  const start = useRef<{ x: number; y: number; from: Turn } | null>(null)

  useEffect(() => {
    let last = scrollY
    const reset = () => {
      if (Math.abs(scrollY - last) < 40) return
      last = scrollY
      if (!start.current) turn.current = { x: 0, y: 0 }
    }
    addEventListener('scroll', reset, { passive: true })
    return () => removeEventListener('scroll', reset)
  }, [])

  const release = () => {
    start.current = null
  }
  return [
    turn,
    {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        start.current = { x: event.clientX, y: event.clientY, from: turn.current }
        event.currentTarget.setPointerCapture(event.pointerId)
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (!start.current) return
        const { x, y, from } = start.current
        const tilt = event.pointerType === 'mouse' ? (event.clientY - y) * 0.2 : 0
        turn.current = {
          x: from.x - (event.clientX - x) * 0.35,
          y: Math.max(-18, Math.min(40, from.y + tilt)),
        }
      },
      onPointerUp: release,
      onPointerCancel: release,
    },
  ] as const
}
