// Jugador con física (Rapier): una esfera que choca con el terreno, los corales, las tortugas y los límites del mapa
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, BallCollider, CuboidCollider } from '@react-three/rapier'
import { Vector3 } from 'three'

export const LIMIT = 40 // límites del mapa
const SPEED = 8
const forward = new Vector3()
const right = new Vector3()
const move = new Vector3()

export default function Player() {
  const { camera } = useThree()
  const body = useRef()
  const keys = useRef({})

  useEffect(() => {
    const down = (e) => (keys.current[e.code] = true)
    const up = (e) => (keys.current[e.code] = false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [])

  useFrame(() => {
    const b = body.current
    if (!b) return
    const k = keys.current
    camera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()
    right.crossVectors(forward, camera.up).normalize()
    move.set(0, 0, 0)
    if (k.KeyW || k.ArrowUp) move.add(forward)
    if (k.KeyS || k.ArrowDown) move.sub(forward)
    if (k.KeyD || k.ArrowRight) move.add(right)
    if (k.KeyA || k.ArrowLeft) move.sub(right)
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(SPEED)
    const vy = ((k.Space ? 1 : 0) - (k.ShiftLeft ? 1 : 0)) * SPEED
    b.setLinvel({ x: move.x, y: vy, z: move.z }, true) // al soltar las teclas se detiene
    const p = b.translation()
    camera.position.set(p.x, p.y, p.z)
  })

  return (
    <>
      <RigidBody ref={body} position={[0, 2, 12]} colliders={false} gravityScale={0} lockRotations>
        <BallCollider args={[0.5]} />
      </RigidBody>
      {/* Paredes del mapa, techo (bajo la superficie) y suelo de seguridad */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1, 20, LIMIT + 5]} position={[LIMIT + 1, 8, 0]} />
        <CuboidCollider args={[1, 20, LIMIT + 5]} position={[-LIMIT - 1, 8, 0]} />
        <CuboidCollider args={[LIMIT + 5, 20, 1]} position={[0, 8, LIMIT + 1]} />
        <CuboidCollider args={[LIMIT + 5, 20, 1]} position={[0, 8, -LIMIT - 1]} />
        <CuboidCollider args={[LIMIT + 5, 1, LIMIT + 5]} position={[0, 16.5, 0]} />
        <CuboidCollider args={[LIMIT + 20, 0.5, LIMIT + 20]} position={[0, -0.5, 0]} />
      </RigidBody>
    </>
  )
}
