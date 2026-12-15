<<<<<<< HEAD
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { FishModel, CoralModel, TurtleModel, TrashModel } from './models'

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647 }
export const TRASH_TOTAL = 12

function Fish({ id, radius, speed, y, offset, color }) {
  const ref = useRef()
=======
import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { FishModel, CoralModel, CoralBleach, TurtleModel, TrashModel, WithFallback } from './models'
import Terrain, { FlatFloor } from './Terrain'
import { useGame, TRASH_BASE, AFFECTED } from './store'

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647 }
const TURTLES = [[-8, 0, -6], [12, 0, 10], [-20, 0, 18]]

function Fish({ id, radius, speed, y, offset, color, variant }) {
  const ref = useRef()
  const body = useRef()
>>>>>>> origin/main
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + offset
    ref.current.position.set(Math.cos(t) * radius, y + Math.sin(t * 2) * 0.3, Math.sin(t) * radius)
    ref.current.rotation.y = -t
<<<<<<< HEAD
  })
  return <group ref={ref} userData={{ type: 'fish', id }}><FishModel color={color} /></group>
}

export default function Ecosystem({ collected }) {
  const corals = useMemo(() => {
    const r = rng(42)
    const colors = ['#ff6f91', '#ffb347', '#c77dff', '#ff8fab']
    return Array.from({ length: 40 }, (_, i) => ({
      id: 'coral-' + i, position: [(r() - 0.5) * 70, 0, (r() - 0.5) * 70],
      color: colors[Math.floor(r() * colors.length)], height: 1 + r() * 3,
=======
    body.current.rotation.y = Math.sin(clock.elapsedTime * 6 + offset) * 0.25 // coleteo
  })
  return <group ref={ref} userData={{ type: 'fish', id }}><group ref={body}><FishModel color={color} variant={variant} /></group></group>
}

export default function Ecosystem() {
  const { collected, extraTrash, helped, health } = useGame()
  const [ground, setGround] = useState(null)
  const gy = (x, z) => (ground ? ground(x, z) : 0)
  const onGround = useMemo(() => (fn) => setGround(() => fn), [])
  const corals = useMemo(() => {
    const r = rng(42)
    return Array.from({ length: 40 }, (_, i) => ({
      id: 'coral-' + i, position: [(r() - 0.5) * 70, 0, (r() - 0.5) * 70],
      variant: i, size: 1.8 + r() * 2.2,
>>>>>>> origin/main
    }))
  }, [])
  const fish = useMemo(() => {
    const r = rng(7)
    return Array.from({ length: 14 }, (_, i) => ({
<<<<<<< HEAD
      id: 'fish-' + i, radius: 6 + r() * 25, speed: 0.15 + r() * 0.25, y: 2 + r() * 6, offset: r() * 6,
=======
      id: 'fish-' + i, variant: i, radius: 6 + r() * 25, speed: 0.15 + r() * 0.25, y: 2 + r() * 6, offset: r() * 6,
>>>>>>> origin/main
      color: ['#ffd166', '#06d6a0', '#ef476f', '#118ab2'][i % 4],
    }))
  }, [])
  const trash = useMemo(() => {
    const r = rng(99)
    const kinds = ['bottle', 'bag', 'can', 'net']
<<<<<<< HEAD
    return Array.from({ length: TRASH_TOTAL }, (_, i) => ({
=======
    return Array.from({ length: TRASH_BASE }, (_, i) => ({
>>>>>>> origin/main
      id: 'trash-' + i, kind: kinds[i % 4], position: [(r() - 0.5) * 60, 0, (r() - 0.5) * 60], rot: r() * 6,
    }))
  }, [])

  return (
    <>
<<<<<<< HEAD
      <ambientLight intensity={0.7} />
      <directionalLight position={[10, 30, 10]} intensity={1.1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#e3c98e" />
      </mesh>
      {corals.map((c) => (
        <group key={c.id} position={c.position} userData={{ type: 'coral', id: c.id }}>
          <CoralModel color={c.color} height={c.height} />
        </group>
      ))}
      {fish.map((f) => <Fish key={f.id} {...f} />)}
      {[[-8, 0, -6], [12, 0, 10]].map((p, i) => (
        <group key={i} position={p} userData={{ type: 'turtle', id: 'turtle-' + i }}><TurtleModel /></group>
      ))}
      {trash.filter((t) => !collected.has(t.id)).map((t) => (
        <group key={t.id} position={t.position} rotation={[0, t.rot, 0]} userData={{ type: 'trash', id: t.id, kind: t.kind }}>
=======
      <CoralBleach health={health} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[10, 30, 10]} intensity={1.1} />
      <WithFallback fallback={<FlatFloor />}><Terrain onReady={onGround} /></WithFallback>
      {corals.map((c) => (
        <group key={c.id} position={[c.position[0], gy(c.position[0], c.position[2]), c.position[2]]} userData={{ type: 'coral', id: c.id }}>
          <CoralModel variant={c.variant} size={c.size} />
        </group>
      ))}
      {fish.slice(0, Math.round(fish.length * (0.25 + 0.75 * (health / 100)))).map((f) => <Fish key={f.id} {...f} />)}
      {TURTLES.map((p, i) => {
        const id = 'turtle-' + i
        return (
          <group key={id} position={[p[0], gy(p[0], p[2]), p[2]]} userData={{ type: 'turtle', id }}>
            <TurtleModel affected={AFFECTED.includes(id) && !helped.has(id)} />
          </group>
        )
      })}
      {[...trash, ...extraTrash].filter((t) => !collected.has(t.id)).map((t) => (
        <group key={t.id} position={[t.position[0], gy(t.position[0], t.position[2]) + 0.05, t.position[2]]} rotation={[0, t.rot, 0]} userData={{ type: 'trash', id: t.id, kind: t.kind }}>
>>>>>>> origin/main
          <TrashModel kind={t.kind} />
        </group>
      ))}
    </>
  )
}
