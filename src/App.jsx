<<<<<<< HEAD
import { useRef, useState, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import Ecosystem from './Ecosystem'
import Player from './Player'
import Interactor from './Interactor'
import UI from './UI'
import { INFO } from './info'

const POINTS_TRASH = 10 // valor provisorio: se ajusta en el diseño de gamificación
const HEALTH_PER_TRASH = 3

export default function App() {
  const [entered, setEntered] = useState(false)
  const [collected, setCollected] = useState(new Set())
  const [points, setPoints] = useState(0)
  const [health, setHealth] = useState(50)
  const [target, setTarget] = useState(null)
  const [info, setInfo] = useState(null)
  const seen = useRef(new Set())

  const onActivate = useCallback((data) => {
    if (!data) return setInfo(null)
    if (data.type === 'trash') {
      if (seen.current.has(data.id)) return
      seen.current.add(data.id)
      setCollected(new Set(seen.current))
      setPoints((p) => p + POINTS_TRASH) // HU-04
      setHealth((h) => Math.min(100, h + HEALTH_PER_TRASH))
      setInfo({ ...INFO.trash[data.kind], reward: `+${POINTS_TRASH} puntos de conservación` })
    } else {
      setInfo(INFO[data.type]) // HU-03
    }
  }, [])

=======
import { Suspense, useEffect, useState, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { PointerLockControls, Stats, useProgress } from '@react-three/drei'
import Ecosystem from './Ecosystem'
import Environment from './Environment'
import Player from './Player'
import Interactor from './Interactor'
import UI from './UI'
import Result from './Result'
import { INFO } from './info'
import { useGame } from './store'

function Loader() {
  const { active, progress } = useProgress()
  return active ? <div className="loader">Cargando modelos… {Math.round(progress)}%</div> : null
}

export default function App() {
  const [entered, setEntered] = useState(false)
  const setTarget = useGame((s) => s.setTarget)
  const finished = useGame((s) => s.finished)

  const onAction = useCallback((data, kind) => {
    const g = useGame.getState()
    if (!data) return g.setInfo(null)
    if (data.type === 'trash') {
      if (kind === 'main') g.collectTrash(data.id, data.kind, INFO.trash[data.kind]) // HU-04
      return
    }
    if (data.type === 'turtle' && g.isAffected(data.id)) { // HU-05
      if (!g.identified.has(data.id)) return g.examine(data.id, INFO.turtleAffected)
      if (kind === 'alt') return g.wrongHelp()
      return g.rescue(data.id, INFO.turtleFreed)
    }
    g.setInfo(INFO[data.type]) // HU-03
  }, [])

 
  useEffect(() => {
    if (!entered || finished) return
    const first = setTimeout(() => useGame.getState().pollute(), 25000)
    const loop = setInterval(() => useGame.getState().pollute(), 45000)
    const key = (e) => { if (e.code === 'KeyP') useGame.getState().pollute(); if (e.code === 'Enter') useGame.getState().finish() }
    window.addEventListener('keydown', key)
    return () => { clearTimeout(first); clearInterval(loop); window.removeEventListener('keydown', key) }
  }, [entered, finished])

  if (finished) return <Result />

>>>>>>> origin/main
  if (!entered) {
    return (
      <div className="start">
        <h1>🌊 EcoExplorer</h1>
        <p>Explora un ecosistema marino y descubre cómo cuidarlo.</p>
        <button onClick={() => setEntered(true)}>Entrar al ecosistema</button>
      </div>
    )
  }

  return (
    <>
<<<<<<< HEAD
      <Canvas camera={{ position: [0, 2, 12], fov: 70 }}>
        <color attach="background" args={['#0a4f7a']} />
        <fog attach="fog" args={['#0a4f7a', 8, 55]} />
        <Ecosystem collected={collected} />
        <Player />
        <Interactor onTarget={setTarget} onActivate={onActivate} />
        <PointerLockControls />
      </Canvas>
      <UI target={target} info={info} points={points} health={health} collectedCount={collected.size} />
=======
      <Canvas camera={{ position: [0, 2, 12], fov: 70 }} dpr={[1, 1.5]}>
        <Environment />
        <Suspense fallback={null}><Ecosystem /></Suspense>
        <Player />
        <Interactor onTarget={setTarget} onAction={onAction} />
        <PointerLockControls />
        {new URLSearchParams(window.location.search).has('debug') && <Stats />}
      </Canvas>
      <UI />
      <Loader />
>>>>>>> origin/main
    </>
  )
}
