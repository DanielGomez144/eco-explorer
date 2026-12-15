// HU-06: el agua, la niebla y el barco reflejan el estado del ecosistema
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color } from 'three'
import { useGame } from './store'
import { BoatModel } from './models'

const CLEAR = new Color('#0a4f7a')
const MURKY = new Color('#4d5a35')
const tmp = new Color()

function Boat() {
  const ref = useRef()
  const t0 = useRef(null)
  useFrame(({ clock }) => {
    if (t0.current === null) t0.current = clock.elapsedTime
    const p = (clock.elapsedTime - t0.current) / 10
    ref.current.position.set(-45 + p * 90, 15.5, -20)
    ref.current.visible = p < 1
  })
  return <group ref={ref}><BoatModel /></group>
}

export default function Environment() {
  const bg = useRef()
  const fog = useRef()
  const events = useGame((s) => s.pollutionEvents)
  useFrame((_, dt) => {
    const h = useGame.getState().health / 100
    tmp.copy(MURKY).lerp(CLEAR, h)
    const k = Math.min(1, dt * 2)
    bg.current.lerp(tmp, k)
    fog.current.color.lerp(tmp, k)
    fog.current.far += (20 + 40 * h - fog.current.far) * k // menos visibilidad si hay contaminación
  })
  return (
    <>
      <color ref={bg} attach="background" args={['#0a4f7a']} />
      <fog ref={fog} attach="fog" args={['#0a4f7a', 8, 55]} />
      {events > 0 && <Boat key={events} />}
    </>
  )
}
