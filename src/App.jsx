import { Suspense, useEffect, useState, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { PointerLockControls, Stats, useProgress } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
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
  const debug = new URLSearchParams(window.location.search).has('debug')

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

  // HU-06: actividad contaminante periódica (P la dispara a mano para pruebas)
  useEffect(() => {
    if (!entered || finished) return
    const first = setTimeout(() => useGame.getState().pollute(), 25000)
    const loop = setInterval(() => useGame.getState().pollute(), 45000)
    const key = (e) => { if (e.code === 'KeyP') useGame.getState().pollute(); if (e.code === 'Enter') useGame.getState().finish() }
    window.addEventListener('keydown', key)
    return () => { clearTimeout(first); clearInterval(loop); window.removeEventListener('keydown', key) }
  }, [entered, finished])

  if (finished) return <Result />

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
      <Canvas camera={{ position: [0, 2, 12], fov: 70 }} dpr={[1, 1.5]}>
        <Environment />
        <Suspense fallback={null}>
          <Physics gravity={[0, -2.5, 0]} debug={debug}>
            <Ecosystem />
            <Player />
          </Physics>
        </Suspense>
        <Interactor onTarget={setTarget} onAction={onAction} />
        <PointerLockControls />
        {debug && <Stats />}
      </Canvas>
      <UI />
      <Loader />
    </>
  )
}
