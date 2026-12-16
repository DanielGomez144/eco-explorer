import { memo, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, BallCollider, CuboidCollider } from '@react-three/rapier'
import { FishModel, CoralModel, CoralBleach, TurtleModel, TrashModel, WithFallback } from './models'
import Terrain, { FlatFloor } from './Terrain'
import { useGame, TRASH_BASE, AFFECTED } from './store'

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647 }
const TURTLES = [[-8, -6], [12, 10], [-20, 18]]
// Mitad de las dimensiones (caja de colisión) de cada residuo, ya escalado
const HALF = { bottle: [0.2, 0.2, 0.6], can: [0.17, 0.3, 0.17], bag: [0.36, 0.19, 0.55], net: [1.1, 0.26, 1.1] }
const DROP_Y = 14 // altura desde la que caen los residuos del vertido

function Fish({ id, radius, speed, y, offset, color, variant }) {
  const ref = useRef()
  const body = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + offset
    ref.current.position.set(Math.cos(t) * radius, y + Math.sin(t * 2) * 0.3, Math.sin(t) * radius)
    ref.current.rotation.y = -t
    body.current.rotation.y = Math.sin(clock.elapsedTime * 6 + offset) * 0.25 // coleteo
  })
  return <group ref={ref} userData={{ type: 'fish', id }}><group ref={body}><FishModel color={color} variant={variant} /></group></group>
}

// Coral: cuerpo fijo con colisión esférica (el jugador y los residuos chocan con él)
const CoralBody = memo(function CoralBody({ id, x, y, z, size, variant }) {
  const pos = useMemo(() => [x, y, z], [x, y, z])
  return (
    <RigidBody type="fixed" colliders={false} position={pos}>
      <BallCollider args={[size * 0.4]} position={[0, size * 0.4, 0]} />
      <group userData={{ type: 'coral', id }}><CoralModel variant={variant} size={size} /></group>
    </RigidBody>
  )
})

// Tortuga: cuerpo fijo con caja de colisión
const TurtleBody = memo(function TurtleBody({ id, x, y, z, affected }) {
  const pos = useMemo(() => [x, y, z], [x, y, z])
  return (
    <RigidBody type="fixed" colliders={false} position={pos}>
      <CuboidCollider args={[0.8, 0.4, 1.25]} position={[0, 0.4, 0]} />
      <group userData={{ type: 'turtle', id }}><TurtleModel affected={affected} /></group>
    </RigidBody>
  )
})

// Residuo: cuerpo dinámico. Se hunde despacio (amortiguación del agua), rebota poco y se apoya en el terreno
const TrashBody = memo(function TrashBody({ id, kind, x, y, z, rot }) {
  const pos = useMemo(() => [x, y, z], [x, y, z])
  const rotation = useMemo(() => [0, rot, 0], [rot])
  const h = HALF[kind] || HALF.net
  return (
    <RigidBody position={pos} rotation={rotation} colliders={false} linearDamping={2.2} angularDamping={2} friction={1} restitution={0}>
      <CuboidCollider args={h} position={[0, h[1], 0]} />
      <group userData={{ type: 'trash', id, kind }}><TrashModel kind={kind} /></group>
    </RigidBody>
  )
})

export default function Ecosystem() {
  const { collected, extraTrash, helped, health } = useGame()
  const [ground, setGround] = useState(null)
  const onGround = useMemo(() => (fn) => setGround(() => fn), [])
  const gy = (x, z) => (ground ? ground(x, z) : 0)

  const corals = useMemo(() => {
    const r = rng(42)
    return Array.from({ length: 40 }, (_, i) => ({ id: 'coral-' + i, x: (r() - 0.5) * 70, z: (r() - 0.5) * 70, variant: i, size: 1.8 + r() * 2.2 }))
  }, [])
  const fish = useMemo(() => {
    const r = rng(7)
    return Array.from({ length: 14 }, (_, i) => ({
      id: 'fish-' + i, variant: i, radius: 6 + r() * 25, speed: 0.15 + r() * 0.25, y: 2 + r() * 6, offset: r() * 6,
      color: ['#ffd166', '#06d6a0', '#ef476f', '#118ab2'][i % 4],
    }))
  }, [])
  const trash = useMemo(() => {
    const r = rng(99)
    const kinds = ['bottle', 'bag', 'can', 'net']
    return Array.from({ length: TRASH_BASE }, (_, i) => ({ id: 'trash-' + i, kind: kinds[i % 4], position: [(r() - 0.5) * 60, 0, (r() - 0.5) * 60], rot: r() * 6 }))
  }, [])

  return (
    <>
      <CoralBleach health={health} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[10, 30, 10]} intensity={1.1} />
      <WithFallback fallback={<FlatFloor />}><Terrain onReady={onGround} /></WithFallback>
      {fish.slice(0, Math.round(fish.length * (0.25 + 0.75 * (health / 100)))).map((f) => <Fish key={f.id} {...f} />)}
      {/* Los cuerpos físicos se crean cuando ya se conoce la altura del terreno */}
      {ground && corals.map((c) => <CoralBody key={c.id} id={c.id} x={c.x} y={gy(c.x, c.z)} z={c.z} size={c.size} variant={c.variant} />)}
      {ground && TURTLES.map(([x, z], i) => {
        const id = 'turtle-' + i
        return <TurtleBody key={id} id={id} x={x} y={gy(x, z)} z={z} affected={AFFECTED.includes(id) && !helped.has(id)} />
      })}
      {ground && [...trash, ...extraTrash].filter((t) => !collected.has(t.id)).map((t) => (
        <TrashBody key={t.id} id={t.id} kind={t.kind} x={t.position[0]} z={t.position[2]} rot={t.rot}
          y={t.drop ? DROP_Y : gy(t.position[0], t.position[2]) + 1} />
      ))}
    </>
  )
}
